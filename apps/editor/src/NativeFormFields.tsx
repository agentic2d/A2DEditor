import { RememberedGroup } from './RememberedGroup';
import { tr } from './i18n';
import { EditorDialog } from './EditorDialog';
import { NativeBlendEditor } from './NativeBlendEditor';
import { BezierWarpEditor } from './BezierWarpEditor';
import { prepareWarpTopology, applyWarpTopology, } from '../../../packages/edit/src/native-warp-topology';
import { NativeGridEditor } from './NativeGridEditor';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { useState } from 'react';
const formLabels: Record<string, string> = {
    originX: tr('Inspector ox'),
    originY: tr('Inspector oy'),
    angleDegrees: tr('Inspector angleDegrees'),
    scale: tr('Inspector scale'),
    reflectX: tr('Inspector flipX'),
    reflectY: tr('Inspector flipY'),
    opacity: tr('Inspector opacity'),
};
export function NativeFormFields({ kernel, document: doc, interaction, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
}) {
    const node = interaction.state.selection.length === 1
        ? doc.authoring?.nativeCascade?.deformers.find((n) => n.id === interaction.state.selection[0])
        : undefined;
    const [columns, setColumns] = useState(node?.columns ?? 2), [rows, setRows] = useState(node?.rows ?? 2);
    const [clearRevision, setClearRevision] = useState<number | null>(null);
    const [activePoint, setActivePoint] = useState(0);
    const [topologyPreview, setTopologyPreview] = useState<{
        id: string;
        revision: number;
        error: number;
        columns: number;
        rows: number;
    } | null>(null);
    const [error, setError] = useState('');
    if (!node)
        return null;
    const match = node.grid.cells.findIndex((cell) => node.grid.axes.every((axis, i) => Math.abs((interaction.state.parameters[axis.parameterId] ??
        doc.parameters.find((p) => p.id === axis.parameterId)!.defaultValue) -
        axis.keys[cell.coordinate[i]!]!) < 1e-6));
    const index = Math.max(0, match), form = node.grid.cells[index]!.form;
    const overlay = node.geometryOverrides;
    const visible = { ...form, ...overlay };
    const masked = (key: string) => !!overlay && Object.hasOwn(overlay, key === 'originX' || key === 'originY' ? 'origin' : key);
    const pointCount = (form.controlPoints?.length ?? 0) / 2;
    const point = activePoint < pointCount ? activePoint : 0;
    const values = node.type === 'rotation'
        ? {
            originX: visible.origin?.[0] ?? 0,
            originY: visible.origin?.[1] ?? 0,
            angleDegrees: visible.angleDegrees ?? 0,
            scale: visible.scale ?? 1,
            reflectX: form.reflectX ?? false,
            reflectY: form.reflectY ?? false,
            opacity: form.opacity ?? 1,
        }
        : { opacity: form.opacity ?? 1 };
    return (<fieldset className="native-form-fields" disabled={interaction.state.locked} aria-label="原生关键形属性">
      {overlay && (<div>
          <p>{tr('Geometry override is active')}</p>
          <button type="button" onClick={() => setClearRevision(kernel.inspect().revision)}>
            {tr('Clear geometry override')}
          </button>
          {clearRevision !== null && (<EditorDialog title={tr('Clear geometry override')} cancelLabel={tr('Cancel')} onCancel={() => setClearRevision(null)} confirm={{
                    label: tr('Restore keyform geometry'),
                    disabled: interaction.state.locked,
                    action: () => {
                        try {
                            kernel.execute(clearRevision, [
                                { type: 'native_cascade.geometry_override', nodeId: node.id, geometry: null },
                            ]);
                            setError('');
                        }
                        catch (e) {
                            setError(String(e));
                        }
                        setClearRevision(null);
                    },
                }}>
              <p>{tr('Restore geometry explanation', { id: node.id })}</p>
            </EditorDialog>)}
        </div>)}
      <select aria-label="属性关键形" value={index} onChange={(e) => {
            const cell = node.grid.cells[Number(e.target.value)]!;
            const parameters = { ...interaction.state.parameters };
            node.grid.axes.forEach((axis, i) => {
                parameters[axis.parameterId] = axis.keys[cell.coordinate[i]!]!;
            });
            interaction.session?.updatePreviewParameters(parameters, interaction.state.time);
        }}>
        {node.grid.cells.map((c, i) => (<option key={i} value={i}>
            {node.grid.axes
                .map((axis, j) => `${doc.parameters.find((p) => p.id === axis.parameterId)?.name ?? axis.parameterId}=${axis.keys[c.coordinate[j]!]}`)
                .join(', ') || '默认'}
            {i === match ? '（当前）' : ''}
          </option>))}
      </select>
      <button onClick={() => {
            const parameters = { ...interaction.state.parameters };
            node.grid.axes.forEach((axis, i) => {
                parameters[axis.parameterId] = axis.keys[node.grid.cells[index]!.coordinate[i]!]!;
            });
            interaction.session?.updatePreviewParameters(parameters, interaction.state.time);
        }}>
        定位属性关键形
      </button>
      {match < 0 && <p>当前为插值姿态；属性编辑目标为列表所示格点，请先定位确认。</p>}
      {Object.entries(values).map(([key, value]) => (<label key={`${node.id}:${index}:${key}:${interaction.state.documentRevision}`}>
          {formLabels[key]}
          <input disabled={match < 0 || masked(key)} aria-label={`form ${key}`} type={typeof value === 'boolean' ? 'checkbox' : 'number'} step="any" defaultValue={typeof value === 'number' ? value : undefined} defaultChecked={typeof value === 'boolean' ? value : undefined} onFocus={(e) => {
                e.currentTarget.dataset.revision = String(kernel.inspect().revision);
            }} onKeyDown={(e) => {
                if (e.key === 'Escape') {
                    if (typeof value === 'boolean')
                        e.currentTarget.checked = value;
                    else
                        e.currentTarget.value = String(value);
                    e.currentTarget.dataset.cancel = 'true';
                    e.currentTarget.blur();
                }
                if (e.key === 'Enter')
                    e.currentTarget.blur();
            }} onBlur={(e) => {
                if (e.currentTarget.dataset.cancel) {
                    delete e.currentTarget.dataset.cancel;
                    return;
                }
                const nextValue = typeof value === 'boolean'
                    ? e.currentTarget.checked
                    : Number(e.currentTarget.value);
                if (nextValue === value)
                    return;
                try {
                    if (Number(e.currentTarget.dataset.revision) !== kernel.inspect().revision)
                        throw new Error('文档已更改，请重新编辑');
                    if (match < 0)
                        throw new Error('请先定位关键形');
                    if (typeof value === 'number' &&
                        (!e.currentTarget.value.trim() || !Number.isFinite(nextValue)))
                        throw new Error('请输入有限数值');
                    const next = { ...form };
                    if (key === 'originX' || key === 'originY') {
                        const origin = [...(form.origin ?? [0, 0])];
                        origin[key === 'originX' ? 0 : 1] = nextValue as number;
                        next.origin = origin;
                    }
                    else
                        Object.assign(next, { [key]: nextValue });
                    kernel.executeInput(interaction.state.documentRevision, [
                        {
                            type: 'native_cascade.form',
                            targetId: node.id,
                            coordinate: node.grid.cells[index]!.coordinate,
                            form: next,
                            merge: true,
                        },
                    ]);
                    setError('');
                }
                catch (error) {
                    setError(String(error));
                }
            }}/>
        </label>))}
      {node.type === 'warp' && pointCount > 0 && (<fieldset disabled={match < 0 || masked('controlPoints')} className="native-points" aria-label={tr('Warp control point values')}>
          <legend>控制点（局部坐标）</legend>
          <label>
            控制点
            <select aria-label="选择控制点" value={point} onChange={(e) => setActivePoint(Number(e.target.value))}>
              {Array.from({ length: pointCount }, (_, i) => (<option key={i} value={i}>
                  {i}
                </option>))}
            </select>
          </label>
          {['X', 'Y'].map((axis, dimension) => (<label key={axis}>
              {axis}
              <input aria-label={`控制点 ${point} ${axis}`} type="number" step="any" key={`${node.id}:${interaction.state.documentRevision}:${index}:${point}:${axis}`} defaultValue={visible.controlPoints![point * 2 + dimension]} onFocus={(e) => {
                    e.currentTarget.dataset.revision = String(kernel.inspect().revision);
                }} onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                        e.currentTarget.value = String(form.controlPoints![point * 2 + dimension]);
                        e.currentTarget.dataset.cancel = 'true';
                        e.currentTarget.blur();
                    }
                    else if (e.key === 'Enter')
                        e.currentTarget.blur();
                }} onBlur={(e) => {
                    if (e.currentTarget.dataset.cancel) {
                        delete e.currentTarget.dataset.cancel;
                        return;
                    }
                    try {
                        const value = Number(e.currentTarget.value);
                        if (!e.currentTarget.value.trim() || !Number.isFinite(value))
                            throw new RangeError('请输入有限控制点值');
                        if (Number(e.currentTarget.dataset.revision) !== kernel.inspect().revision)
                            throw new RangeError('文档已更改，请重新输入');
                        if (value === form.controlPoints![point * 2 + dimension])
                            return;
                        const controlPoints = [...form.controlPoints!];
                        controlPoints[point * 2 + dimension] = value;
                        kernel.executeInput(interaction.state.documentRevision, [
                            {
                                type: 'native_cascade.form',
                                targetId: node.id,
                                coordinate: node.grid.cells[index]!.coordinate,
                                form: { controlPoints },
                                merge: true,
                            },
                        ]);
                        setError('');
                    }
                    catch (error) {
                        setError(String(error));
                    }
                }}/>
            </label>))}
        </fieldset>)}
      <RememberedGroup id="grid-tools" title={tr('Keyform tools')} defaultOpen={false}>
        {node.type === 'warp' && (<fieldset aria-label={tr('Warp resampling')}>
            <legend>{tr('Warp subdivision')}</legend>
            <label>
              列数
              <input aria-label={tr('Warp resampling columns')} type="number" min="1" max="32" value={columns} onChange={(e) => {
                setColumns(Number(e.target.value));
                setTopologyPreview(null);
            }}/>
            </label>
            <label>
              行数
              <input aria-label={tr('Warp resampling rows')} type="number" min="1" max="32" value={rows} onChange={(e) => {
                setRows(Number(e.target.value));
                setTopologyPreview(null);
            }}/>
            </label>
            <button onClick={() => {
                try {
                    const next = prepareWarpTopology(doc, node.id, columns, rows);
                    setTopologyPreview({
                        id: node.id,
                        revision: kernel.inspect().revision,
                        error: next.maxError,
                        columns,
                        rows,
                    });
                    setError('');
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
              预览网格重采样
            </button>
            {topologyPreview && (<EditorDialog title={tr('Warp resampling')} cancelLabel="取消网格重采样" onCancel={() => setTopologyPreview(null)} confirm={{
                    label: '确认网格重采样',
                    disabled: interaction.state.locked,
                    action: () => {
                        try {
                            applyWarpTopology(kernel, topologyPreview.revision, topologyPreview.id, topologyPreview.columns, topologyPreview.rows);
                            setTopologyPreview(null);
                            setError('');
                        }
                        catch (e) {
                            setTopologyPreview(null);
                            setError(String(e));
                        }
                    },
                }}>
                <p>
                  {topologyPreview.id} 的网格将重采样为 {topologyPreview.columns} 列 ×{' '}
                  {topologyPreview.rows} 行。
                </p>
                <p>
                  最大误差{' '}
                  <output aria-label={tr('Warp resampling error')}>{topologyPreview.error}</output>
                </p>
              </EditorDialog>)}
          </fieldset>)}
        {node.type === 'warp' && match >= 0 && !overlay?.controlPoints && (<BezierWarpEditor key={`${node.id}:${index}`} kernel={kernel} document={doc} id={node.id} cell={index}/>)}
        <NativeGridEditor key={node.id} kernel={kernel} document={doc} node={node}/>
        <NativeBlendEditor key={`blend-${node.id}`} kernel={kernel} document={doc} node={node}/>
      </RememberedGroup>
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
