import { imageMaterials } from '../../../packages/edit/src/image-materials';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { availableId, polygon, prepareImageMesh, rectangle, validCrop, type Crop, type ImageSource, type Outline, } from '../../../packages/edit/src/image-mesh';
import type { TextureAsset } from '../../../packages/model/src/document';
import { EditorDialog } from './EditorDialog';
import type { CreationProps } from './ObjectCreation';
import { ParentPicker } from './ParentPicker';
import { readRaster } from './read-raster';
import { tr } from './i18n';
type Props = CreationProps & {
    ids: Set<string>;
    anchor?: string;
    initialPart: string;
    initialParent: string;
    done: (id: string) => void;
};
type Mode = 'adaptive' | 'rectangle' | 'manual';
function full({ width, height }: TextureAsset) {
    return { x: 0, y: 0, width, height };
}
function useOutline(texture: TextureAsset | undefined, crop: Crop | undefined, mode: Mode, spacing: number, points: number[]) {
    const job = useMemo(() => texture &&
        crop &&
        validCrop(texture, crop) &&
        mode === 'adaptive' &&
        crop.width * crop.height <= 1048576 &&
        Number.isInteger(spacing) &&
        spacing >= 4 &&
        spacing <= 64
        ? { texture, crop, spacing }
        : null, [texture, crop, mode, spacing]);
    const [response, setResponse] = useState<{
        job: typeof job;
        outline: Outline | null;
    }>();
    useEffect(() => {
        if (!job)
            return;
        const worker = new Worker(new URL('./workers/image-mesh.worker.ts', import.meta.url), {
            type: 'module',
        });
        const timer = setTimeout(() => worker.postMessage(job), 180);
        worker.onmessage = ({ data }: MessageEvent<Outline | null>) => setResponse({ job, outline: data });
        worker.onerror = () => setResponse({ job, outline: null });
        return () => {
            clearTimeout(timer);
            worker.terminate();
        };
    }, [job]);
    if (!texture || !crop)
        return {};
    if (!validCrop(texture, crop))
        return { hint: tr('Invalid texture region') };
    if (mode === 'rectangle')
        return { outline: rectangle };
    if (mode === 'manual') {
        const outline = polygon(points);
        return {
            outline,
            hint: points.length >= 6 && !outline ? tr('Invalid mesh contour') : undefined,
        };
    }
    if (crop.width * crop.height > 1048576)
        return { hint: tr('Crop before meshing') };
    if (!job)
        return { hint: tr('PSD mesh spacing') };
    if (response?.job !== job)
        return { hint: tr('Preparing PSD mesh preview') };
    return response.outline ? { outline: response.outline } : { hint: tr('No mesh contour') };
}
function MeshPreview({ texture, crop, outline, manual, points, add, select, }: {
    texture: TextureAsset;
    crop: Crop;
    outline?: Outline | null;
    manual: boolean;
    points: number[];
    add: (u: number, v: number) => void;
    select?: (crop: Crop) => void;
}) {
    const ref = useRef<HTMLCanvasElement>(null);
    const start = useRef<[
        number,
        number
    ] | null>(null);
    const [drag, setDrag] = useState<Crop>();
    const view = manual ? crop : full(texture);
    const source = useMemo(() => {
        const image = document.createElement('canvas');
        image.width = texture.width;
        image.height = texture.height;
        image
            .getContext('2d')!
            .putImageData(new ImageData(new Uint8ClampedArray(texture.rgba), texture.width, texture.height), 0, 0);
        return image;
    }, [texture]);
    const scale = Math.min(800 / view.width, 480 / view.height);
    const w = Math.max(1, Math.round(view.width * scale)), h = Math.max(1, Math.round(view.height * scale));
    useEffect(() => {
        const ctx = ref.current!.getContext('2d')!;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(source, view.x, view.y, view.width, view.height, 0, 0, w, h);
        const x = (v: number) => ((v - view.x) * w) / view.width, y = (v: number) => ((v - view.y) * h) / view.height;
        const box = drag ?? crop;
        ctx.strokeStyle = '#ffca61';
        ctx.lineWidth = 3;
        ctx.strokeRect(x(box.x), y(box.y), (box.width * w) / view.width, (box.height * h) / view.height);
        if (drag)
            return;
        const px = (u: number) => x(crop.x + u * crop.width), py = (v: number) => y(crop.y + v * crop.height);
        if (outline) {
            const { uvs, indices } = outline;
            ctx.strokeStyle = '#50efff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let i = 0; i < indices.length; i++) {
                const j = indices[i]! * 2;
                if (i % 3 === 0)
                    ctx.moveTo(px(uvs[j]!), py(uvs[j + 1]!));
                else
                    ctx.lineTo(px(uvs[j]!), py(uvs[j + 1]!));
                if (i % 3 === 2)
                    ctx.closePath();
            }
            ctx.stroke();
        }
        if (manual) {
            ctx.fillStyle = ctx.strokeStyle = '#ffcf55';
            ctx.beginPath();
            for (let i = 0; i < points.length; i += 2) {
                const a = px(points[i]!), b = py(points[i + 1]!);
                ctx.lineTo(a, b);
                ctx.fillRect(a - 4, b - 4, 8, 8);
            }
            ctx.stroke();
        }
    }, [source, w, h, view.x, view.y, view.width, view.height, drag, crop, outline, manual, points]);
    const position = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clamp = (v: number) => Math.max(0, Math.min(1, v));
        return [
            clamp((e.clientX - rect.left) / rect.width),
            clamp((e.clientY - rect.top) / rect.height),
        ] as const;
    };
    function region(e: React.PointerEvent<HTMLCanvasElement>) {
        if (!start.current)
            return;
        const [u, v] = position(e), [a, b] = start.current;
        const x = Math.round(u * texture.width), y = Math.round(v * texture.height);
        return {
            x: Math.min(a, x),
            y: Math.min(b, y),
            width: Math.abs(x - a),
            height: Math.abs(y - b),
        };
    }
    return (<canvas ref={ref} width={w} height={h} aria-label={tr('Image mesh preview')} className="mesh-image-preview" onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary)
                return;
            const [u, v] = position(e);
            if (manual) {
                add(u, v);
                return;
            }
            if (select) {
                start.current = [Math.round(u * texture.width), Math.round(v * texture.height)];
                e.currentTarget.setPointerCapture(e.pointerId);
            }
        }} onPointerMove={(e) => {
            if (start.current)
                setDrag(region(e));
        }} onPointerUp={(e) => {
            const c = region(e);
            start.current = null;
            setDrag(undefined);
            if (c && c.width && c.height)
                select?.(c);
        }} onPointerCancel={() => {
            start.current = null;
            setDrag(undefined);
        }}/>);
}
export function ImageMeshDialog({ doc, request, interaction, kernel, close, ids, anchor, initialPart, initialParent, done, }: Props) {
    const form = useId();
    const { state } = interaction;
    const [upload, setUpload] = useState<TextureAsset>();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [id, setId] = useState<string>();
    const [parent, setParent] = useState(initialParent), [part, setPart] = useState(initialPart);
    const [mode, setMode] = useState<Mode>('adaptive'), [spacing, setSpacing] = useState('12');
    const [points, setPoints] = useState<number[]>([]);
    const [box, setBox] = useState<Crop>();
    const sources = useMemo(() => {
        const list: (ImageSource & {
            key: string;
            name: string;
        })[] = [];
        for (const layer of doc.authoring?.layers ?? []) {
            const texture = doc.textures?.find((t) => t.id === layer.textureId);
            if (!layer.meshId && layer.kind === 'raster' && texture)
                list.push({ texture, layer, key: 'layer:' + layer.id, name: layer.name });
        }
        const library = imageMaterials(doc);
        for (const texture of doc.textures ?? []) {
            const name = library.items.find((i) => i.id === texture.id)?.path ?? texture.id;
            list.push({ texture, key: 'texture:' + texture.id, name });
        }
        if (upload)
            list.push({ texture: upload, imported: true, key: 'upload', name: upload.id });
        return list;
    }, [doc, upload]);
    const [choice, setChoice] = useState(request.textureId ? 'texture:' + request.textureId : 'layer:' + anchor);
    const source = sources.find((s) => s.key === choice) ?? sources[0];
    const texture = source?.texture;
    const crop = useMemo(() => (texture ? (box ?? full(texture)) : undefined), [texture, box]);
    const { outline, hint } = useOutline(texture, crop, mode, Number(spacing), points);
    const key = (id ??
        availableId(ids, ('Mesh-' +
            (source?.layer?.name ??
                source?.name
                    .split('/')
                    .at(-1)
                    ?.replace(/\.[^.]+$/, '') ??
                '1')).slice(0, 100))).trim();
    function choose(value: string) {
        setChoice(value);
        setBox(undefined);
        setPoints([]);
        setError('');
    }
    function resize(value: Crop) {
        setBox(value);
        setPoints([]);
        setError('');
    }
    const enabled = !state.locked && !busy && key && !!outline;
    return (<EditorDialog title={tr('Create mesh from image')} cancelLabel={tr('Cancel')} onCancel={close} confirm={{ form, label: tr('Create mesh'), disabled: !enabled }}>
      <form className="image-mesh-form" id={form} onSubmit={(e) => {
            e.preventDefault();
            if (!enabled || !source || !crop || !outline)
                return;
            if (ids.has(key) || key === texture?.id) {
                setError(tr('Duplicate chain ID'));
                return;
            }
            try {
                const next = prepareImageMesh(doc, source, crop, outline, key, part || null, parent || null, state.parameters);
                kernel.commitPrepared(state.documentRevision, next, 'artmesh.create');
                done(key);
            }
            catch (e) {
                setError(tr('PSD mesh creation failed', { error: String(e) }));
            }
        }}>
        <div>
          <label>
            {tr('Mesh ID')}
            <input required maxLength={256} value={id ?? key} onChange={(e) => {
            setId(e.target.value);
            setError('');
        }}/>
          </label>
          {source && (<label>
              {tr('Image source')}
              <select disabled={busy} value={source.key} onChange={(e) => choose(e.target.value)}>
                {sources.map((s) => (<option key={s.key} value={s.key}>
                    {s.layer ? tr('Source layer') : tr('Image material')} · {s.name} (
                    {s.texture.width} × {s.texture.height})
                  </option>))}
              </select>
            </label>)}
          <label>
            {tr('Import image')}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/bmp" disabled={busy} onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file)
                return;
            setBusy(true);
            e.target.value = '';
            try {
                const image = await readRaster(file, 2048 * 2048);
                setUpload({ ...image, id: availableId(ids, file.name.slice(0, 128)) });
                choose('upload');
            }
            catch {
                setError(tr('Cannot read image'));
            }
            finally {
                setBusy(false);
            }
        }}/>
          </label>
          <ParentPicker doc={doc} part value={part} onChange={setPart}/>
          <ParentPicker doc={doc} value={parent} onChange={setParent}/>
          <label>
            {tr('PSD mesh generation method')}
            <select value={mode} onChange={(e) => {
            setMode(e.target.value as Mode);
            setError('');
        }}>
              <option value="adaptive">{tr('Adaptive contour mesh')}</option>
              <option value="rectangle">{tr('Rectangular base mesh')}</option>
              <option value="manual">{tr('Manual mesh')}</option>
            </select>
          </label>
          {mode === 'adaptive' && (<label>
              {tr('PSD mesh spacing')}
              <input type="number" min={4} max={64} required value={spacing} onChange={(e) => setSpacing(e.target.value)}/>
            </label>)}
        </div>
        <div>
          {texture && crop ? (<>
              {!source?.layer && (<>
                  <div className="creation-row">
                    {(['x', 'y', 'width', 'height'] as const).map((k) => (<label key={k}>
                        {tr(`Crop ${k}`)}
                        <input type="number" min={k === 'x' || k === 'y' ? 0 : 1} required value={crop[k]} onChange={(e) => resize({ ...crop, [k]: Number(e.target.value) })}/>
                      </label>))}
                  </div>
                  <button type="button" onClick={() => resize(full(texture))}>
                    {tr('Full texture')}
                  </button>
                </>)}
              <p>
                {tr(mode === 'manual'
                ? 'Trace mesh contour'
                : source?.layer
                    ? 'Keep source position'
                    : 'Select atlas region')}
              </p>
              {validCrop(texture, crop) && (<MeshPreview key={source?.key} texture={texture} crop={crop} outline={outline} manual={mode === 'manual'} points={points} add={(u, v) => setPoints((p) => (p.length >= 512 ? p : [...p, u, v]))} select={source?.layer ? undefined : resize}/>)}
              {mode === 'manual' && (<div className="creation-row">
                  <button type="button" disabled={!points.length} onClick={() => setPoints((p) => p.slice(0, -2))}>
                    {tr('Undo point')}
                  </button>
                  <button type="button" disabled={!points.length} onClick={() => setPoints([])}>
                    {tr('Clear contour')}
                  </button>
                </div>)}
              {outline && (<p role="status">
                  {tr('PSD mesh preview counts', {
                    vertices: outline.uvs.length / 2,
                    triangles: outline.indices.length / 3,
                })}
                </p>)}
              {hint && <p role="status">{hint}</p>}
            </>) : (<p>{tr('Select an image first')}</p>)}
          {error && <p role="alert">{error}</p>}
        </div>
      </form>
    </EditorDialog>);
}
