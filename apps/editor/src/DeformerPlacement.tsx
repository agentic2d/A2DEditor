import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { beginPlacement, defaultWarpPlacement, initialGeometry, type WarpSizeStrategy, } from '../../../packages/edit/src/deformer-placement';
import { availableId, objectIds } from '../../../packages/edit/src/image-mesh';
import { editNativeStructure } from '../../../packages/edit/src/native-structure';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EvaluatedMesh } from '../../../packages/eval/src/document';
import type { EditorDocument } from '../../../packages/model/src/document';
import { canvasToolSelectorId, exitCanvasTool } from './canvas-tools';
import { ParentPicker } from './ParentPicker';
import { meshBindingWarning } from './mesh-binding-warning';
import { PlacementSurface } from './PlacementSurface';
import { RotationPlacementSettings } from './RotationPlacementSettings';
import { WarpSizeSelect, type WarpSizeChoice } from './WarpSizeSelect';
import { tr } from './i18n';
import type { useSession } from './useSession';
import './deformer-placement.css';
function errorText(error: unknown) {
    const messages = [
        'Cannot invert warp parent',
        'Cannot preserve the current mesh pose',
        'Mesh already has a legacy warp',
        'Missing mesh pose',
        'Choose meshes with a common parent',
        'Missing parent deformer',
        'Invalid warp placement',
        'Empty mesh bounds',
        'Invalid rotation placement',
        'Invalid deformer insertion',
        'Cannot preserve deformer pose',
    ] as const;
    const message = messages.find((key) => key === (error as Error)?.message);
    return message ? tr(message) : String(error);
}
type Props = {
    workspace: EditorKernel;
    revision: number;
    doc: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    controlsHost: HTMLElement | null;
    settingsHost: HTMLElement;
    meshes: readonly EvaluatedMesh[];
    visible: boolean;
    busy: boolean;
};
type Series = {
    createdId?: string;
    grid?: string[];
    bezier?: string[];
    sizeStrategy?: WarpSizeStrategy;
    padding?: number;
};
type DraftProps = Props & {
    series?: Series;
    setSeries: (value?: Series) => void;
    waiting: boolean;
};
function capture({ doc, interaction: { state, placement: seed }, revision, meshes, series, waiting }: DraftProps, strategy?: WarpSizeStrategy) {
    const selection = seed?.request.selection;
    const sizing = seed ? selection : series;
    const fit = strategy ?? sizing?.sizeStrategy;
    const sizeStrategy: WarpSizeChoice = fit ?? (selection?.fit === false ? 'manual' : 'selection_bounds');
    const snapshot = {
        pose: state.parameters,
        revision,
        sizeStrategy,
        padding: sizing?.padding,
    };
    if (waiting)
        return { ...snapshot, placement: null, geometry: undefined, error: '' };
    try {
        const placement = beginPlacement(doc, state.selection, state.parameters, meshes, seed?.request, state.tool === 'create-rotation' ? 'rotation' : 'warp', { sizeStrategy: fit, padding: sizing?.padding });
        const geometry = placement
            ? initialGeometry(placement, state.tool === 'create-rotation', seed?.request)
            : undefined;
        return { ...snapshot, placement, geometry, error: '' };
    }
    catch (error) {
        return { ...snapshot, placement: null, geometry: undefined, error: errorText(error) };
    }
}
function Divisions({ bezier = false, values, update, }: {
    bezier?: boolean;
    values: readonly string[];
    update: (values: string[]) => void;
}) {
    const fields = bezier
        ? (['Placement bezier columns', 'Placement bezier rows'] as const)
        : (['Warp columns', 'Warp rows'] as const);
    return (<fieldset className="placement-divisions">
      <legend>{tr(bezier ? 'Placement bezier grid' : 'Placement grid')}</legend>
      {fields.map((field, i) => (<label key={field}>
          {tr(i ? 'Placement rows' : 'Placement columns')}
          <input type="number" aria-label={tr(field)} min={1} max={bezier ? 16 : 64} required value={values[i]} onChange={(e) => {
                const next = [...values];
                next[i] = e.currentTarget.value;
                update(next);
            }}/>
        </label>))}
    </fieldset>);
}
const valid = (values: readonly string[], max: number) => values.every((v) => Number.isInteger(+v) && +v >= 1 && +v <= max);
export function DeformerPlacement(props: Props) {
    const [series, setSeries] = useState<Series>();
    const { state, placement } = props.interaction;
    const waiting = !!series?.createdId &&
        !placement &&
        state.selection.length === 1 &&
        state.selection[0] === series.createdId;
    useEffect(() => {
        if (series?.createdId && !waiting)
            setSeries({ ...series, createdId: undefined });
    }, [series, waiting]);
    return (<PlacementDraft key={JSON.stringify([state.selection, placement?.revision, waiting])} {...props} series={series} setSeries={setSeries} waiting={waiting}/>);
}
function PlacementDraft(props: DraftProps) {
    const { workspace, interaction, settingsHost, controlsHost, doc, visible, busy, revision, meshes, series, setSeries, waiting, } = props;
    const { state, session } = interaction;
    const [start, setStart] = useState(() => capture(props));
    const { placement } = start;
    const ids = useMemo(() => objectIds(doc), [doc]);
    const request = interaction.placement?.request;
    const [id, setId] = useState(() => request?.id ?? availableId(ids, state.tool === 'create-rotation' ? 'Rotation' : 'Warp'));
    const [part, setPart] = useState(placement?.partId ?? '');
    const [grid, setGrid] = useState([
        String(request?.columns ?? series?.grid?.[0] ?? defaultWarpPlacement.columns),
        String(request?.rows ?? series?.grid?.[1] ?? defaultWarpPlacement.rows),
    ]);
    const [bezier, setBezier] = useState([
        String(request?.bezier?.columns ?? series?.bezier?.[0] ?? defaultWarpPlacement.bezier.columns),
        String(request?.bezier?.rows ?? series?.bezier?.[1] ?? defaultWarpPlacement.bezier.rows),
    ]);
    const [geometry, setGeometry] = useState(start.geometry);
    const [error, setError] = useState('');
    const [dragging, setDragging] = useState(false);
    const stale = !!(placement || start.error) &&
        (revision !== start.revision ||
            JSON.stringify(start.pose) !== JSON.stringify(state.parameters));
    const locked = busy || state.locked || !session;
    const key = id.trim();
    const validGrid = valid(grid, 64);
    const warning = locked
        ? tr('Placement locked')
        : stale
            ? tr('Placement changed')
            : start.error ||
                (!placement
                    ? ''
                    : !key
                        ? tr('New deformer ID')
                        : ids.has(key)
                            ? tr('Duplicate chain ID')
                            : !validGrid || !valid(bezier, 16)
                                ? tr('Placement division limits')
                                : '');
    const disabled = !!warning || !placement || !geometry || dragging;
    function cancel() {
        exitCanvasTool(interaction);
    }
    function reset(strategy?: WarpSizeStrategy) {
        const next = capture(props, strategy);
        if (strategy && next.error) {
            setError(next.error);
            return;
        }
        setStart(next);
        setGeometry(next.geometry);
        setError('');
    }
    function confirm() {
        if (disabled || !session || !placement || !geometry)
            return;
        const current = session.inspect();
        if (current.locked || current.tool !== state.tool || current.revision !== state.revision)
            return;
        try {
            editNativeStructure(workspace, start.revision, {
                mode: 'create',
                id: key,
                parentId: placement.parentId,
                partId: part,
                above: placement.aboveId ? { id: placement.aboveId, pose: start.pose } : undefined,
                ...('origin' in geometry
                    ? {
                        kind: 'rotation' as const,
                        pivot: geometry.origin,
                        direction: geometry.direction,
                        handleLength: geometry.handleLength,
                    }
                    : {
                        kind: 'warp' as const,
                        columns: Number(grid[0]),
                        rows: Number(grid[1]),
                        bounds: geometry.bounds,
                        bezier: { columns: Number(bezier[0]), rows: Number(bezier[1]) },
                    }),
                selection: placement.bind
                    ? {
                        meshIds: placement.meshIds,
                        pose: start.pose,
                        fit: false,
                        padding: 0,
                        bind: true,
                        preserve: placement.preserve,
                    }
                    : undefined,
            });
            if (series)
                setSeries({
                    createdId: key,
                    grid,
                    bezier,
                    sizeStrategy: start.sizeStrategy === 'manual' ? undefined : start.sizeStrategy,
                    padding: start.padding,
                });
            session.update(session.inspect().revision, {
                selection: [key],
                vertex: null,
                topology: null,
                tool: series ? state.tool : 'select',
            });
        }
        catch (error) {
            setError(errorText(error));
        }
    }
    useEffect(() => {
        function handle(event: KeyboardEvent) {
            if (event.defaultPrevented ||
                event.isComposing ||
                event.repeat ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                (event.key !== 'Enter' && event.key !== 'Escape') ||
                document.querySelector('dialog[open],[aria-modal="true"]'))
                return;
            const target = event.target;
            if (!(target instanceof Element))
                return;
            const settings = settingsHost.contains(target);
            const canvas = visible &&
                (target === document.body ||
                    target.id === canvasToolSelectorId ||
                    target.closest('.mesh-edit-viewport'));
            if (!canvas && !settings && !controlsHost?.contains(target))
                return;
            if (event.key === 'Enter' &&
                target.closest('button,input,select,textarea,[contenteditable="true"]') &&
                target.id !== canvasToolSelectorId)
                return;
            event.preventDefault();
            if (event.key === 'Escape')
                cancel();
            else
                confirm();
        }
        window.addEventListener('keydown', handle);
        return () => window.removeEventListener('keydown', handle);
    });
    const status = warning || error;
    const scope = placement?.scope;
    const scopeLabel = scope?.deformerIds.size
        ? tr('Rotation scope', { deformers: scope.deformerIds.size, meshes: scope.meshIds.size })
        : '';
    const bindingWarning = placement?.bind && meshBindingWarning(doc, placement.parentId, placement.changingParent);
    const hint = placement
        ? placement.aboveId
            ? tr('Insert above deformer', { id: placement.aboveId })
            : !placement.bind && placement.parentId
                ? tr('Insert below deformer', { id: placement.parentId })
                : placement.bind
                    ? tr('Placement selection', { count: placement.meshIds.length })
                    : tr('Place without binding')
        : tr(waiting ? 'Choose next placement mesh' : 'Choose placement mesh');
    const summary = bindingWarning && placement
        ? tr('Placement selection with animation warning', { count: placement.meshIds.length })
        : hint;
    const resetButton = (<button type="button" disabled={locked || dragging} onClick={() => reset()}>
      {tr('Reset placement')}
    </button>);
    return (<>
      {controlsHost &&
            createPortal(<>
            <button type="button" disabled={disabled} onClick={confirm}>
              {tr('Confirm placement')}
            </button>
            <button type="button" onClick={cancel}>
              {tr('Cancel')}
            </button>
            {stale ? (resetButton) : (<button type="button" onClick={() => window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'currentTool' }))}>
                {tr('Placement settings')}
              </button>)}
            <output role={status ? 'alert' : 'status'} title={status || bindingWarning || scopeLabel || hint} className={bindingWarning ? 'warning' : undefined}>
              {status || summary}
            </output>
          </>, controlsHost)}
      {createPortal(<div className="placement-settings">
          {!visible && (<button type="button" onClick={() => window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'editor' }))}>
              {tr('Return to canvas')}
            </button>)}
          <p>{hint}</p>
          {scopeLabel && <p className="warning">{scopeLabel}</p>}
          {status && <p role="alert">{status}</p>}
          {placement && (<>
              <label>
                {tr('New deformer ID')}
                <input required maxLength={128} value={id} onChange={(e) => {
                    setId(e.target.value);
                    setError('');
                }}/>
              </label>
              {!!doc.authoring?.parts?.length && (<ParentPicker doc={doc} value={part} onChange={setPart} part/>)}
              {placement.parentId && (<p>
                  {tr('Parent deformer')} · {placement.parentId}
                </p>)}
              {bindingWarning && <p className="warning">{bindingWarning}</p>}
              {placement.bind && !placement.preserve && (<p className="warning">{tr('Keep local mesh coordinates warning')}</p>)}
              {geometry && 'origin' in geometry ? (<RotationPlacementSettings value={geometry} onChange={(value) => {
                        setGeometry(value);
                        setError('');
                    }}/>) : (<>
                  {!!placement.meshIds.length && (<WarpSizeSelect placement disabled={locked || stale || dragging} value={geometry &&
                            start.geometry &&
                            'bounds' in start.geometry &&
                            geometry.bounds !== start.geometry.bounds
                            ? 'manual'
                            : start.sizeStrategy} onChange={(next) => {
                            if (next !== 'manual')
                                reset(next);
                        }}/>)}
                  <Divisions values={grid} update={setGrid}/>
                  <Divisions values={bezier} update={setBezier} bezier/>
                </>)}
            </>)}
          <label className="placement-repeat">
            <input type="checkbox" checked={!!series} disabled={locked || dragging} onChange={(e) => {
                if (waiting)
                    cancel();
                else
                    setSeries(e.target.checked ? {} : undefined);
            }}/>
            {tr('Sequential create')}
          </label>
          {(placement || stale) && resetButton}
        </div>, settingsHost)}
      <PlacementSurface disabled={locked || stale || !visible} parent={placement?.parent} view={state.view} geometry={geometry} columns={validGrid ? Number(grid[0]) : 1} rows={validGrid ? Number(grid[1]) : 1} meshes={meshes} rotationMeshIds={scope?.meshIds} onPick={(id) => session?.update(state.revision, { selection: [id], topology: null, vertex: null })} onChange={(value) => {
            setGeometry(value);
            setError('');
        }} onCancel={cancel} onDrag={setDragging} onError={(e) => setError(errorText(e))}/>
    </>);
}
