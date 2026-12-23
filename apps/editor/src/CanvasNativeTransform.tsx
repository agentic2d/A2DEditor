import { rotationBlendFrame } from '../../../packages/edit/src/rotation-blend-frame';
import { canvasBlendTarget, hasActiveShape } from './canvas-blend-target';
import { bezierBlendFrame } from '../../../packages/edit/src/bezier-blend-frame';
import { bezierBasis, transformBezierControls } from '../../../packages/edit/src/bezier-warp';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { CascadeForm } from '../../../packages/model/src/native-cascade';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { additiveGeometryCommand, nativeGestureFrame, } from '../../../packages/edit/src/native-gesture';
import { TransformFields } from './CanvasPreciseTransform';
import { rotationAngle, rotationTip, rotationGuideFrame, defaultHandleLength, } from '../../../packages/edit/src/rotation-guide-frame';
import type { useSession } from './useSession';
import { tr } from './i18n';
export function CanvasNativeTransform({ blendTarget, doc, workspace, interaction: { session, state }, revision, disabled, }: {
    blendTarget: string;
    doc: EditorDocument;
    workspace: EditorWorkspace;
    interaction: ReturnType<typeof useSession>;
    revision: number;
    disabled: boolean;
}) {
    if (state.selection.length !== 1 || !['native-edit', 'select'].includes(state.tool))
        return null;
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === state.selection[0]);
    if (!node)
        return null;
    const cellIndex = node.grid.cells.findIndex((cell) => node.grid.axes.every((axis, index) => {
        const value = state.parameters[axis.parameterId] ??
            doc.parameters.find((p) => p.id === axis.parameterId)?.defaultValue;
        return value !== undefined && Math.abs(value - axis.keys[cell.coordinate[index]!]!) < 1e-6;
    }));
    const cell = node.grid.cells[cellIndex];
    const unavailable = (message: 'Additive shape has no valid contribution; locate it or adjust preview parameters' | 'Locate base or select active shape' | 'Geometry override is active' | 'Native precision requires an exact key' | 'Native precision requires plain geometry') => (<fieldset className="canvas-precise-transform">
      <legend>{tr('Precise canvas transform')}</legend>
      <p>{tr(message)}</p>
    </fieldset>);
    const { binding, blendCell } = canvasBlendTarget(node, blendTarget);
    if (node.geometryOverrides)
        return unavailable('Geometry override is active');
    if (!cell && !binding)
        return unavailable('Native precision requires an exact key');
    if (!binding && hasActiveShape(node, doc, state.parameters))
        return unavailable('Locate base or select active shape');
    const slot = binding ? blendCell : cellIndex;
    const form = binding ? binding.forms[slot] : cell!.form;
    if (!form)
        return unavailable('Native precision requires plain geometry');
    const record = doc.authoring?.bezierWarps?.find((r) => r.id === node.id && r.cell === slot && r.blendId === binding?.id);
    const curve = record && record.basis === bezierBasis(form.controlPoints ?? []) ? record : undefined;
    let blend: ReturnType<typeof bezierBlendFrame> | undefined;
    let axis: ReturnType<typeof rotationBlendFrame> | undefined;
    if (binding) {
        try {
            if (node.type === 'rotation')
                axis = rotationBlendFrame(doc, node.id, state.parameters, binding.id, slot);
            else
                blend = bezierBlendFrame(doc, node.id, state.parameters, binding.id, slot);
        }
        catch {
            return unavailable('Additive shape has no valid contribution; locate it or adjust preview parameters');
        }
    }
    const { toWorld, toLocal, parent } = nativeGestureFrame(doc, node.id, Math.max(0, cellIndex), state.parameters, binding ? 'evaluated' : 'keyform');
    const rotation = node.type === 'rotation';
    const shown = axis?.visible ?? form;
    const origin = [shown.origin?.[0] ?? 0, shown.origin?.[1] ?? 0] as const;
    const angle = shown.angleDegrees ?? 0;
    const guide = rotation ? rotationGuideFrame(origin, parent) : undefined;
    const scale = shown.scale ?? 1;
    const handleLength = node.handleLength ?? defaultHandleLength;
    if (rotation ? scale <= 0 : !form.controlPoints?.length)
        return unavailable('Native precision requires plain geometry');
    const local: readonly (readonly [
        number,
        number
    ])[] = rotation
        ? [origin, rotationTip(origin, angle + (node.baseAngle ?? 0), handleLength * scale)]
        : Array.from({ length: form.controlPoints!.length / 2 }, (_, i) => [
            form.controlPoints![i * 2]!,
            form.controlPoints![i * 2 + 1]!,
        ]);
    const targets = local.map((point, i) => {
        const uv = blend
            ? ([
                (i % (node.columns! + 1)) / node.columns!,
                Math.floor(i / (node.columns! + 1)) / node.rows!,
            ] as const)
            : ([0, 0] as const);
        const visible = blend ? blend.toVisible(point, ...uv) : point;
        return { target: guide ? guide.toScreen(visible) : toWorld(visible), visible, uv };
    });
    return (<TransformFields key={JSON.stringify([state.tool, node.id, blendTarget, cell?.coordinate, state.parameters])} disabled={disabled || state.locked} targets={targets} pivot={rotation ? targets[0]!.target : undefined} allowAnchor={!rotation} onApply={(moved, transform) => {
            if (!session || session.inspect().revision !== state.revision || session.inspectAutoKey())
                throw new Error('Stale native transform');
            const pivot = rotation ? toLocal(moved[0]!.target, origin) : undefined;
            const points = moved.map(({ target, visible, uv }, i) => {
                const localPoint = pivot
                    ? i === 0
                        ? pivot
                        : rotationGuideFrame(pivot, parent).toLocal(target)
                    : toLocal(target, visible);
                return blend ? blend.toAuthored(localPoint, ...uv) : localPoint;
            });
            if (curve) {
                const next = transformBezierControls(curve.state, node.rows!, node.columns!, points.flat(), (p, uv) => {
                    const visible = blend ? blend.toVisible(p, ...uv) : p;
                    const nextPoint = toLocal(transform(toWorld(visible)), visible);
                    return blend ? blend.toAuthored(nextPoint, ...uv) : nextPoint;
                });
                workspace.execute(revision, [
                    {
                        type: 'native_cascade.bezier',
                        id: node.id,
                        cell: slot,
                        ...(binding ? { blendId: binding.id } : {}),
                        state: next,
                    },
                ]);
                return;
            }
            if (binding && !rotation) {
                workspace.execute(revision, [
                    additiveGeometryCommand(node.id, binding.id, slot, form, {
                        controlPoints: points.flat(),
                    }),
                ]);
                return;
            }
            let patch: CascadeForm;
            if (rotation) {
                const [a, b] = points;
                const dx = b![0] - a![0], dy = b![1] - a![1];
                const length = Math.hypot(dx, dy);
                if (length < 1e-8)
                    throw new Error('Collapsed rotation axis');
                patch = {
                    origin: [...a!],
                    angleDegrees: rotationAngle(a!, b!, node.baseAngle ?? 0, angle),
                    scale: length / handleLength,
                };
            }
            else {
                patch = { controlPoints: points.flat() };
            }
            workspace.execute(revision, [
                axis
                    ? axis.command(patch)
                    : {
                        type: 'native_cascade.form',
                        targetId: node.id,
                        coordinate: cell!.coordinate,
                        form: patch,
                    },
            ]);
        }}/>);
}
