import { ParentPicker } from './ParentPicker';
import { BoneCreationDialog, type BonePlacement } from './BoneCreationDialog';
import { useId, useMemo, useState } from 'react';
import { availableId, objectIds } from '../../../packages/edit/src/image-mesh';
import { defaultWarpPlacement, placementPart, rotationScopeIds, } from '../../../packages/edit/src/deformer-placement';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import { editNativeStructure, type DeformerCreation, } from '../../../packages/edit/src/native-structure';
import { placeDeformer } from './canvas-tools';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { tr } from './i18n';
import { EditorDialog } from './EditorDialog';
import { ImageMeshDialog } from './ImageMeshDialog';
import { meshBindingWarning } from './mesh-binding-warning';
import { WarpSizeSelect, type WarpSizeChoice } from './WarpSizeSelect';
import './object-creation.css';
export type Creation = {
    kind: 'part' | 'warp' | 'rotation' | 'mesh' | 'bone';
    placement?: BonePlacement;
    anchor?: string;
    textureId?: string;
};
export type CreationProps = {
    request: Creation;
    doc: EditorDocument;
    kernel: EditorKernel;
    interaction: ReturnType<typeof useSession>;
    close: () => void;
};
export function CreationItems({ open, locked, }: {
    open: (kind: Creation['kind']) => void;
    locked: boolean;
}) {
    const items = [
        ['part', 'New part'],
        ['mesh', 'Create mesh from image'],
        ['warp', 'Native warp'],
        ['rotation', 'Native rotation'],
        ['bone', 'New bone'],
    ] as const;
    return (<>
      {items.map(([kind, key]) => (<button key={kind} type="button" role="menuitem" disabled={locked} onClick={() => open(kind)}>
          {tr(key)}
        </button>))}
    </>);
}
export function ObjectCreation(props: CreationProps) {
    const { request, doc, kernel, interaction, close } = props;
    const { state, session } = interaction;
    const revision = state.documentRevision;
    const anchor = request.anchor ?? (state.selection.length === 1 ? state.selection[0] : undefined);
    const initialPart = doc.authoring?.parts?.find((p) => p.id === anchor)?.id ??
        doc.authoring?.appearances?.find((m) => m.meshId === anchor)?.partId ??
        '';
    const nativeAnchor = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === anchor);
    const initialParent = nativeAnchor?.id ?? '';
    const part = request.kind === 'part';
    const form = useId();
    const [kind, setKind] = useState<'rotation' | 'warp'>(request.kind === 'rotation' ? 'rotation' : 'warp');
    const ids = useMemo(() => objectIds(doc), [doc]);
    const [custom, setCustom] = useState<string>();
    const id = custom ?? availableId(ids, part ? 'Part' : kind === 'warp' ? 'Warp' : 'Rotation');
    const [name, setName] = useState('');
    const candidates = nativeAnchor ? [] : doc.meshes.filter((m) => state.selection.includes(m.id));
    const [excluded, setExcluded] = useState<Set<string>>(() => new Set());
    const meshes = candidates.filter((m) => !excluded.has(m.id));
    const [center, setCenter] = useState(true);
    const [size, setSize] = useState<WarpSizeChoice>('selection_bounds');
    const fit = kind === 'rotation' ? center : size !== 'manual';
    const [bind, setBind] = useState(true);
    const [preserve, setPreserve] = useState(true);
    const [padding, setPadding] = useState(String(defaultWarpPlacement.padding));
    const pad = Number(padding);
    const placementPadding = padding && pad >= 0 && pad <= 100 ? pad : defaultWarpPlacement.padding;
    const [pivotX, setPivotX] = useState('0');
    const [pivotY, setPivotY] = useState('0');
    const [direction, setDirection] = useState('0');
    const fromSelection = !part && candidates.length > 0;
    const parents = new Set(meshes.map((m) => doc.authoring?.nativeCascade?.bindings.find((b) => b.meshId === m.id)?.parentId ?? ''));
    const [chosenParent, setParent] = useState<string>();
    const [asParent, setAsParent] = useState<boolean>();
    const above = !part && (asParent ?? kind === 'rotation') ? nativeAnchor : undefined;
    const scope = above && kind === 'rotation'
        ? rotationScopeIds(doc.authoring?.nativeCascade, above.id, [])
        : undefined;
    const parent = chosenParent ??
        (part ? initialPart : fromSelection && parents.size === 1 ? [...parents][0]! : initialParent);
    const needsMesh = fromSelection && (fit || bind) && !meshes.length;
    const mixedParents = fromSelection && kind === 'rotation' && bind && parents.size > 1;
    const changingParent = meshes.some((m) => m.parentId !== null) || [...parents].some((id) => id !== parent);
    const bindingWarning = bind && meshes.length > 0 && !mixedParents && meshBindingWarning(doc, parent, changingParent);
    const [columns, setColumns] = useState(String(defaultWarpPlacement.columns)), [rows, setRows] = useState(String(defaultWarpPlacement.rows));
    const [error, setError] = useState('');
    function done(created: string) {
        session?.update(session.inspect().revision, {
            selection: [created],
            vertex: null,
            topology: null,
        });
        close();
        window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'properties' }));
    }
    if (request.kind === 'bone')
        return <BoneCreationDialog {...props}/>;
    if (request.kind === 'mesh')
        return (<ImageMeshDialog {...props} ids={ids} anchor={anchor} initialPart={initialPart} initialParent={initialParent} done={done}/>);
    const key = id.trim();
    const submit = (place = false) => {
        if (!key || state.locked || needsMesh || mixedParents)
            return;
        if (ids.has(key)) {
            setError(tr('Duplicate chain ID'));
            return;
        }
        try {
            if (part)
                kernel.execute(revision, [
                    {
                        type: 'part.put',
                        part: {
                            id: key,
                            name: name.trim() || key,
                            visible: true,
                            opacity: 1,
                            parentId: parent || null,
                        },
                    },
                ]);
            else {
                const input: DeformerCreation = {
                    mode: 'create',
                    id: key,
                    kind,
                    parentId: above ? above.parentId : parent || null,
                    partId: placementPart(doc, meshes[0]?.id, above?.id ?? (parent || anchor)),
                    above: above ? { id: above.id, pose: state.parameters } : undefined,
                    columns: Number(columns),
                    rows: Number(rows),
                    pivot: above && fit ? undefined : [Number(pivotX), Number(pivotY)],
                    direction: Number(direction),
                    selection: fromSelection && (fit || bind)
                        ? {
                            meshIds: meshes.map((m) => m.id),
                            pose: state.parameters,
                            fit,
                            bind,
                            preserve,
                            padding: kind === 'warp' ? placementPadding : 0,
                            sizeStrategy: kind === 'warp' && size !== 'manual' ? size : undefined,
                        }
                        : undefined,
                };
                if (place) {
                    placeDeformer(interaction, input);
                    close();
                    return;
                }
                editNativeStructure(kernel, revision, input);
            }
            done(key);
        }
        catch (e) {
            const message = e instanceof Error ? e.message : '';
            const errors = [
                'Cannot invert warp parent',
                'Mesh already has a legacy warp',
                'Empty mesh bounds',
                'Cannot preserve the current mesh pose',
                'Missing mesh pose',
                'Invalid deformer insertion',
                'Cannot preserve deformer pose',
                'Invalid rotation placement',
            ] as const;
            const translated = errors.find((key) => key === message);
            setError(translated ? tr(translated) : String(e));
        }
    };
    return (<EditorDialog title={tr(part ? 'New part' : 'Create deformer')} cancelLabel={tr('Cancel')} onCancel={close} confirm={{
            label: tr(part ? 'Create part' : 'Create native deformer'),
            form,
            disabled: state.locked || !key || needsMesh || mixedParents,
        }}>
      <form id={form} onSubmit={(e) => {
            e.preventDefault();
            submit();
        }}>
        <label>
          {tr('Object ID')}
          <input required maxLength={part ? 240 : 128} aria-label={tr(part ? 'New part ID' : 'New deformer ID')} value={id} onChange={(e) => {
            setCustom(e.target.value);
            setError('');
        }}/>
        </label>
        {part ? (<label>
            {tr('Part name')}
            <input value={name} placeholder={key} onChange={(e) => setName(e.target.value)}/>
          </label>) : (<label>
            {tr('Object type')}
            <select aria-label={tr('New deformer type')} value={kind} onChange={(e) => setKind(e.target.value === 'warp' ? 'warp' : 'rotation')}>
              <option value="warp">{tr('Native warp')}</option>
              <option value="rotation">{tr('Native rotation')}</option>
            </select>
          </label>)}
        <ParentPicker doc={doc} part={part} creation={!part} value={parent} onChange={setParent} insertion={!part && nativeAnchor
            ? { id: nativeAnchor.id, above: !!above, setAbove: setAsParent }
            : undefined}/>
        {above && (<p>
            {tr('Deformer insertion scope', { id: above.id })}
            {scope &&
                tr('Rotation scope', {
                    deformers: scope.deformerIds.size,
                    meshes: scope.meshIds.size,
                })}
          </p>)}
        {above && kind === 'rotation' && (<label>
            <input type="checkbox" checked={center} onChange={(e) => setCenter(e.target.checked)}/>
            {tr('Center rotation on deformer')}
          </label>)}
        {!part && kind === 'rotation' && (<div className="creation-row">
            {!((fromSelection || above) && fit) && (<>
                <label>
                  {tr('Rotation center X')}
                  <input type="number" required step="any" value={pivotX} onChange={(e) => setPivotX(e.target.value)}/>
                </label>
                <label>
                  {tr('Rotation center Y')}
                  <input type="number" required step="any" value={pivotY} onChange={(e) => setPivotY(e.target.value)}/>
                </label>
              </>)}
            <label>
              {tr('Rotation initial direction')}
              <input type="number" required step="any" value={direction} onChange={(e) => setDirection(e.target.value)}/>
            </label>
          </div>)}
        {!part && kind === 'warp' && (<div className="creation-row">
            <label>
              {tr('Warp columns')}
              <input type="number" min={1} max={64} required value={columns} onChange={(e) => setColumns(e.target.value)}/>
            </label>
            <label>
              {tr('Warp rows')}
              <input type="number" min={1} max={64} required value={rows} onChange={(e) => setRows(e.target.value)}/>
            </label>
          </div>)}
        {fromSelection && (<fieldset className="warp-selection" onChange={() => setError('')}>
            <legend>{tr('Selected meshes ({count})', { count: meshes.length })}</legend>
            <div className="warp-mesh-list">
              {candidates.map((mesh) => (<label key={mesh.id}>
                  <input type="checkbox" checked={!excluded.has(mesh.id)} onChange={(event) => {
                    const next = new Set(excluded);
                    if (event.target.checked)
                        next.delete(mesh.id);
                    else
                        next.add(mesh.id);
                    setExcluded(next);
                }}/>
                  {mesh.id}
                </label>))}
            </div>
            <div className="warp-fit-options">
              {kind === 'warp' ? (<WarpSizeSelect value={size} onChange={setSize}/>) : (<label>
                  <input type="checkbox" checked={center} onChange={(e) => setCenter(e.target.checked)}/>
                  {tr('Center rotation on selection')}
                </label>)}
              {kind === 'warp' && (<label>
                  {tr('Warp padding (%)')}
                  <input type="number" min="0" max="100" step="any" required disabled={!fit || size === 'center_align'} value={padding} onChange={(e) => setPadding(e.target.value)}/>
                </label>)}
            </div>
            <label>
              <input type="checkbox" checked={bind} onChange={(e) => setBind(e.target.checked)}/>
              {tr('Bind selected meshes')}
            </label>
            <label>
              <input type="checkbox" checked={bind && preserve} disabled={!bind} onChange={(e) => setPreserve(e.target.checked)}/>
              {tr('Preserve current appearance')}
            </label>
            {needsMesh && <p role="alert">{tr('Select at least one mesh')}</p>}
            {mixedParents && <p role="alert">{tr('Choose meshes with a common parent')}</p>}
            {bindingWarning && <p className="warning">{bindingWarning}</p>}
            {bind && !preserve && (<p className="warning">{tr('Keep local mesh coordinates warning')}</p>)}
          </fieldset>)}
        {!part && (<button type="button" disabled={state.locked || !key || needsMesh || mixedParents || !session} onClick={(e) => {
                if (e.currentTarget.form?.reportValidity())
                    submit(true);
            }}>
            {tr('Place on canvas')}
          </button>)}
        {error && <p role="alert">{error}</p>}
      </form>
    </EditorDialog>);
}
