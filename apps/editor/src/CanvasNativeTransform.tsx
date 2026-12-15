import type { EditorDocument } from '../../../packages/model/src/document';
import type { CascadeForm } from '../../../packages/model/src/native-cascade';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { nativeGestureFrame } from '../../../packages/edit/src/native-gesture';
import { TransformFields } from './CanvasPreciseTransform';
import type { useSession } from './useSession';
import { tr } from './i18n';
export function CanvasNativeTransform({ doc, workspace, interaction: { session, state }, revision, disabled, }: {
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
    const unavailable = (message: 'Native precision requires an exact key' | 'Native precision requires plain geometry') => (<fieldset className="canvas-precise-transform">
      <legend>{tr('Precise canvas transform')}</legend>
      <p>{tr(message)}</p>
    </fieldset>);
    if (!cell)
        return unavailable('Native precision requires an exact key');
    if (node.geometryOverrides ||
        node.blendShapes?.length ||
        doc.authoring?.bezierWarps?.some((r) => r.id === node.id && r.cell === cellIndex && !r.blendId))
        return unavailable('Native precision requires plain geometry');
    const { form, toWorld, toLocal } = nativeGestureFrame(doc, node.id, cellIndex, state.parameters);
    const rotation = node.type === 'rotation';
    const origin = [form.origin?.[0] ?? 0, form.origin?.[1] ?? 0] as const;
    const angle = form.angleDegrees ?? 0;
    const radians = ((angle + (rotation ? (node.baseAngle ?? 0) : 0)) * Math.PI) / 180;
    const scale = form.scale ?? 1;
    const handleLength = 0.25;
    if (rotation ? scale <= 0 : !form.controlPoints?.length)
        return unavailable('Native precision requires plain geometry');
    const local: readonly (readonly [
        number,
        number
    ])[] = rotation
        ? [
            origin,
            [
                origin[0] + Math.cos(radians) * handleLength * scale,
                origin[1] + Math.sin(radians) * handleLength * scale,
            ],
        ]
        : Array.from({ length: form.controlPoints!.length / 2 }, (_, i) => [
            form.controlPoints![i * 2]!,
            form.controlPoints![i * 2 + 1]!,
        ]);
    const targets = local.map((point) => ({ target: toWorld(point) }));
    return (<TransformFields key={JSON.stringify([state.tool, node.id, cell.coordinate, state.parameters])} disabled={disabled || state.locked} targets={targets} pivot={rotation ? targets[0]!.target : undefined} allowAnchor={!rotation} onApply={(moved) => {
            if (!session || session.inspect().revision !== state.revision || session.inspectAutoKey())
                throw new Error('Stale native transform');
            const points = moved.map(({ target }, index) => toLocal(target, local[index]!));
            let patch: CascadeForm;
            if (rotation) {
                const [a, b] = points;
                const dx = b![0] - a![0], dy = b![1] - a![1];
                const length = Math.hypot(dx, dy);
                if (length < 1e-8)
                    throw new Error('Collapsed rotation axis');
                const raw = (Math.atan2(dy, dx) * 180) / Math.PI - (node.baseAngle ?? 0);
                patch = {
                    origin: [...a!],
                    angleDegrees: raw + 360 * Math.round((angle - raw) / 360),
                    scale: length / handleLength,
                };
            }
            else {
                patch = { controlPoints: points.flat() };
            }
            workspace.execute(revision, [
                {
                    type: 'native_cascade.form',
                    targetId: node.id,
                    coordinate: cell.coordinate,
                    form: patch,
                },
            ]);
        }}/>);
}
