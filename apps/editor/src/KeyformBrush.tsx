import { InfoTip } from './InfoTip';
import { previewNativeRotationBrush } from '../../../packages/edit/src/native-rotation-brush';
import { previewNativeWarpBrush } from '../../../packages/edit/src/native-warp-brush';
import { applyNativeFormCommand } from '../../../packages/edit/src/native-form-tool';
import { useEffect, useRef, useState } from 'react';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import { previewMeshBrushSculpt } from '../../../packages/edit/src/mesh-brush-sculpt';
import { tr } from './i18n';
export function KeyformBrush({ document: doc, meshId, slot, kernel, onPreview, nativeTarget, }: {
    document: EditorDocument;
    meshId: string;
    slot: number;
    kernel: EditorKernel;
    onPreview?: (document: EditorDocument | null) => void;
    nativeTarget?: {
        id: string;
        coordinate: readonly number[];
    };
}) {
    const [handleLength, setHandleLength] = useState(1);
    const native = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === nativeTarget?.id);
    const nativeCell = native?.grid.cells.find((c) => c.coordinate.every((v, i) => v === nativeTarget?.coordinate[i]));
    const triangles: number[] = [];
    if (native)
        for (let r = 0; r < native.rows!; r++)
            for (let c = 0; c < native.columns!; c++) {
                const a = r * (native.columns! + 1) + c, b = a + 1, d = a + native.columns! + 1, e = d + 1;
                triangles.push(a, b, e, a, e, d);
            }
    const mesh = native
        ? {
            grid: { axes: [] },
            forms: [
                native.type === 'warp'
                    ? Float32Array.from(nativeCell!.form.controlPoints!)
                    : Float32Array.from([
                        ...(nativeCell!.form.origin ?? [0, 0]),
                        (nativeCell!.form.origin?.[0] ?? 0) +
                            Math.cos((((nativeCell!.form.angleDegrees ?? 0) + (native.baseAngle ?? 0)) * Math.PI) /
                                180) *
                                handleLength *
                                (nativeCell!.form.scale ?? 1),
                        (nativeCell!.form.origin?.[1] ?? 0) +
                            Math.sin((((nativeCell!.form.angleDegrees ?? 0) + (native.baseAngle ?? 0)) * Math.PI) /
                                180) *
                                handleLength *
                                (nativeCell!.form.scale ?? 1),
                    ]),
            ],
            indices: Uint16Array.from(triangles),
        }
        : doc.meshes.find((m) => m.id === meshId)!;
    const [radius, setRadius] = useState(0.3), [strength, setStrength] = useState(0.5);
    const [pending, setPending] = useState<{
        command: ReturnType<typeof previewMeshBrushSculpt>['command'] | ReturnType<typeof previewNativeWarpBrush>['command'];
        report: {
            affectedVertices: number[];
            maxDisplacement: number;
            canCommit: boolean;
        };
        points: readonly number[];
    } | null>(null);
    const [vertices, setVertices] = useState('');
    const [shrink, setShrink] = useState(false);
    const [brushAction, setBrushAction] = useState('PULL');
    const [shape, setShape] = useState('CIRCLE'), [falloff, setFalloff] = useState('SMOOTH');
    const [hardness, setHardness] = useState(0), [angleDegrees, setAngleDegrees] = useState(0), [aspect, setAspect] = useState(1);
    const [connected, setConnected] = useState(false);
    const [error, setError] = useState('');
    const stroke = useRef<{
        revision: number;
        samples: number[][];
        modifiers: boolean[];
    } | null>(null);
    const revision = useRef<number | null>(null);
    const clear = () => {
        stroke.current = null;
        revision.current = null;
        setPending(null);
        onPreview?.(null);
    };
    useEffect(() => {
        clear();
        setError('');
        return () => onPreview?.(null);
    }, [doc, meshId, slot, nativeTarget?.id, nativeTarget?.coordinate.join(',')]);
    const source = mesh.forms[slot]!;
    const xs = Array.from(source).filter((_, i) => i % 2 === 0), ys = Array.from(source).filter((_, i) => i % 2 === 1);
    const minX = xs.reduce((a, b) => Math.min(a, b), Infinity), minY = ys.reduce((a, b) => Math.min(a, b), Infinity), size = Math.max(xs.reduce((a, b) => Math.max(a, b), -Infinity) - minX, ys.reduce((a, b) => Math.max(a, b), -Infinity) - minY, 0.1) * 1.4;
    const left = minX - size * 0.15, top = minY - size * 0.15;
    const point = (e: React.PointerEvent<SVGSVGElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        return [
            left + ((e.clientX - r.left) / r.width) * size,
            top + ((e.clientY - r.top) / r.height) * size,
        ];
    };
    const move = (e: React.PointerEvent<SVGSVGElement>) => {
        const active = stroke.current;
        if (!active)
            return;
        try {
            if (active.revision !== kernel.inspect().revision)
                throw new Error(tr('Document changed; preview again before confirming.'));
            if (active.samples.length >= 4096)
                throw new Error(tr('Brush sample budget exceeded'));
            const next = point(e), last = active.samples.at(-1)!;
            if ((brushAction !== 'PULL' || e.shiftKey) && next[0] === last[0] && next[1] === last[1])
                return;
            active.samples.push(next);
            active.modifiers.push(e.shiftKey);
            const fixed = brushAction === 'PULL' && !active.modifiers.some(Boolean);
            const samples = fixed ? [active.samples[0]!, next] : active.samples;
            const keys: Record<string, number> = {};
            let index = slot;
            for (const axis of mesh.grid.axes) {
                keys[axis.parameterId] = axis.keys[index % axis.keys.length]!;
                index = Math.floor(index / axis.keys.length);
            }
            const request = {
                meshId,
                keys,
                tip: { radius, shape, falloff, hardness, angleDegrees, aspect },
                strength,
                connected,
                brushAction,
                ...(!fixed && brushAction === 'PULL' && native?.type !== 'rotation'
                    ? { sampleSmooth: active.modifiers }
                    : {}),
                ...(brushAction === 'INFLATE' ? { shrink } : {}),
                ...(vertices.trim()
                    ? {
                        vertices: vertices.split(',').map((v) => {
                            if (!v.trim())
                                throw new Error(tr('Invalid brush vertex list'));
                            return Number(v);
                        }),
                    }
                    : {}),
                samples,
            };
            const preview = nativeTarget
                ? (native?.type === 'rotation' ? previewNativeRotationBrush : previewNativeWarpBrush)(doc, {
                    targetId: nativeTarget.id,
                    ...(native?.type === 'rotation' ? { handleLength } : {}),
                    coordinate: nativeTarget.coordinate,
                    tip: request.tip,
                    strength,
                    connected: native?.type === 'rotation' ? false : connected,
                    brushAction: native?.type === 'rotation' ? 'PULL' : brushAction,
                    ...(!fixed && brushAction === 'PULL' && native?.type !== 'rotation'
                        ? { sampleSmooth: active.modifiers }
                        : {}),
                    ...(brushAction === 'INFLATE' ? { shrink } : {}),
                    ...(vertices.trim()
                        ? {
                            vertices: vertices.split(',').map((v) => {
                                if (!v.trim())
                                    throw new Error(tr('Invalid brush vertex list'));
                                return Number(v);
                            }),
                        }
                        : {}),
                    samples,
                })
                : previewMeshBrushSculpt(doc, request);
            const points = preview.command.type === 'mesh.put'
                ? Array.from(preview.command.mesh.forms[slot]!)
                : (preview.command.form.controlPoints ??
                    (() => {
                        const f = preview.command.form, a = (((f.angleDegrees ?? 0) + (native?.baseAngle ?? 0)) * Math.PI) / 180, o = f.origin ?? [0, 0];
                        return [
                            o[0]!,
                            o[1]!,
                            o[0]! + Math.cos(a) * handleLength * (f.scale ?? 1),
                            o[1]! + Math.sin(a) * handleLength * (f.scale ?? 1),
                        ];
                    })());
            revision.current = active.revision;
            setPending({ ...preview, points });
            setError('');
            const command = preview.command;
            onPreview?.(command.type === 'mesh.put'
                ? { ...doc, meshes: doc.meshes.map((m) => (m.id === meshId ? command.mesh : m)) }
                : applyNativeFormCommand(doc, command));
        }
        catch (e) {
            clear();
            setError(String(e));
        }
    };
    const shown = pending?.points ?? source;
    return (<fieldset className="brush-panel" aria-label={tr('Keyform pull brush')} onKeyDown={(e) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                clear();
            }
        }}>
      <legend>{tr('Keyform pull brush')}</legend>
      <div className="brush-help">
        <InfoTip text={tr('Local keyform coordinates, not posed screen-space. Drag, then confirm or cancel.')}/>
      </div>
      <div className="brush-controls">
        <label>
          {tr('Brush radius')}
          <input aria-label={tr('Brush radius')} type="number" min="0.001" step="0.01" value={radius} onChange={(e) => {
            clear();
            setRadius(Number(e.target.value));
        }}/>
        </label>
        <label>
          {tr('Brush strength')}
          <input aria-label={tr('Brush strength')} type="number" min="0" max="1" step="0.1" value={strength} onChange={(e) => {
            clear();
            setStrength(Number(e.target.value));
        }}/>
        </label>
        <label>
          {tr('Brush shape')}
          <select aria-label={tr('Brush shape')} value={shape} onChange={(e) => {
            clear();
            setShape(e.target.value);
        }}>
            {['CIRCLE', 'LINE', 'RECTANGLE'].map((value) => (<option key={value} value={value}>
                {tr(value === 'CIRCLE'
                ? 'Circle tip'
                : value === 'LINE'
                    ? 'Line tip'
                    : 'Rectangle tip')}
              </option>))}
          </select>
        </label>
        <label>
          {tr('Brush falloff')}
          <select aria-label={tr('Brush falloff')} value={falloff} onChange={(e) => {
            clear();
            setFalloff(e.target.value);
        }}>
            {([
            'SMOOTH',
            'SPHERE',
            'ROOT',
            'INVERSE_SQUARE',
            'SHARP',
            'LINEAR',
            'CONSTANT',
            'RANDOM',
        ] as const).map((value) => (<option key={value} value={value}>
                {tr(({
                SMOOTH: 'Smooth falloff',
                SPHERE: 'Sphere falloff',
                ROOT: 'Root falloff',
                INVERSE_SQUARE: 'Inverse square falloff',
                SHARP: 'Sharp falloff',
                LINEAR: 'Linear falloff',
                CONSTANT: 'Constant falloff',
                RANDOM: 'Random falloff',
            } as const)[value]!)}
              </option>))}
          </select>
        </label>
        <label>
          {tr('Brush hardness')}
          <input aria-label={tr('Brush hardness')} type="number" min="0" max="0.95" step="0.05" value={hardness} onChange={(e) => {
            clear();
            setHardness(Number(e.target.value));
        }}/>
        </label>
        <label>
          {tr('Brush angle')}
          <input aria-label={tr('Brush angle')} type="number" step="1" value={angleDegrees} onChange={(e) => {
            clear();
            setAngleDegrees(Number(e.target.value));
        }}/>
        </label>
        <label>
          {tr('Brush aspect')}
          <input aria-label={tr('Brush aspect')} type="number" min="0.05" max="20" step="0.1" value={aspect} onChange={(e) => {
            clear();
            setAspect(Number(e.target.value));
        }}/>
        </label>
        <label>
          <input type="checkbox" disabled={native?.type === 'rotation'} checked={native?.type === 'rotation' ? false : connected} onChange={(e) => {
            clear();
            setConnected(e.target.checked);
        }}/>
          {tr('Connected brush only')}
        </label>
        <label>
          {tr('Brush action')}
          <select disabled={native?.type === 'rotation'} aria-label={tr('Brush action')} value={native?.type === 'rotation' ? 'PULL' : brushAction} onChange={(e) => {
            clear();
            setBrushAction(e.target.value);
        }}>
            <option value="PULL">{tr('Pull brush')}</option>
            <option value="SMOOTH">{tr('Smooth brush')}</option>
            <option value="INFLATE">{tr('Inflate brush')}</option>
          </select>
        </label>
        {brushAction === 'INFLATE' && (<label>
            <input type="checkbox" checked={shrink} onChange={(e) => {
                clear();
                setShrink(e.target.checked);
            }}/>
            {tr('Shrink brush')}
          </label>)}
        <label>
          {tr('Brush vertex indices')}
          <input aria-label={tr('Brush vertex indices')} placeholder={tr('Empty means all vertices')} value={vertices} onChange={(e) => {
            clear();
            setVertices(e.target.value);
        }}/>
        </label>
        {native?.type === 'rotation' && (<label>
            {tr('Rotation brush handle length')}
            <input aria-label={tr('Rotation brush handle length')} type="number" min="0.001" step="0.1" value={handleLength} onChange={(e) => {
                clear();
                setHandleLength(Number(e.target.value));
            }}/>
          </label>)}
      </div>
      <svg role="img" aria-label={tr('Local keyform brush canvas')} tabIndex={0} viewBox={`${left} ${top} ${size} ${size}`} width="240" height="240" style={{
            touchAction: 'none',
            background: '#242424',
            maxWidth: '100%',
            height: 'auto',
            aspectRatio: 1,
        }} onPointerDown={(e) => {
            if (e.button !== 0)
                return;
            clear();
            stroke.current = {
                revision: kernel.inspect().revision,
                samples: [point(e)],
                modifiers: [e.shiftKey],
            };
            e.currentTarget.setPointerCapture(e.pointerId);
        }} onPointerMove={move} onPointerUp={(e) => {
            move(e);
            stroke.current = null;
            if (e.currentTarget.hasPointerCapture(e.pointerId))
                e.currentTarget.releasePointerCapture(e.pointerId);
        }} onPointerCancel={clear}>
        {Array.from({ length: mesh.indices.length / 3 }, (_, i) => {
            const ids = [mesh.indices[i * 3]!, mesh.indices[i * 3 + 1]!, mesh.indices[i * 3 + 2]!];
            return (<polygon key={i} points={ids.map((v) => `${shown[v * 2]},${shown[v * 2 + 1]}`).join(' ')} fill="#44779955" stroke="#88bbcc" strokeWidth={size / 300}/>);
        })}
        {Array.from({ length: shown.length / 2 }, (_, i) => (<circle key={i} cx={shown[2 * i]} cy={shown[2 * i + 1]} r={size / 90} fill="#ffd84d"/>))}
      </svg>
      {pending && (<p role="status">
          {tr('Affected vertices')}: {pending.report.affectedVertices.length} ·{' '}
          {tr('Maximum vertex displacement')}: {pending.report.maxDisplacement.toPrecision(4)}
        </p>)}
      {pending && !pending.report.canCommit && (<p role="alert">
          {tr('Brush result is empty or has unsafe triangles. Cancel and try a smaller drag.')}
        </p>)}
      {error && <p role="alert">{error}</p>}
      <div className="brush-actions">
        <button disabled={!pending?.report.canCommit} onClick={() => {
            try {
                if (!pending || revision.current === null)
                    return;
                kernel.execute(revision.current, [pending.command]);
                clear();
            }
            catch (e) {
                clear();
                setError(String(e));
            }
        }}>
          <span aria-hidden="true">✓ </span>
          {tr('Confirm brush stroke')}
        </button>
        <button disabled={!pending && !stroke.current} onClick={clear}>
          <span aria-hidden="true">✕ </span>
          {tr('Cancel brush stroke')}
        </button>
      </div>
    </fieldset>);
}
