import type { EditorDocument } from '../../model/src/document';
import { evaluateAppearance, evaluatePartAppearance } from './appearance';
import { buildRenderPlan, type RenderNode } from './compiled-render-order';
export function documentRenderPlan(doc: EditorDocument, pose: Readonly<Record<string, number>>) {
    const parts = doc.authoring?.parts ?? [], looks = doc.authoring?.appearances ?? [];
    const order = new Map(doc.meshes.map((m) => [m.id, evaluateAppearance(doc, m.id, pose).drawOrder]));
    const partOrders = new Map(parts.map((p) => [p.id, evaluatePartAppearance(doc, p.id, pose).drawOrder]));
    const priorities = [...new Set([...order.values(), ...partOrders.values()])].sort((a, b) => a - b);
    const rank = new Map(priorities.map((v, i) => [v, i]));
    for (const [id, value] of order)
        order.set(id, rank.get(value)!);
    const groups = doc.authoring?.nativeCascade?.renderGroups;
    if (groups?.length === 1 && !parts.some((part) => part.offscreen)) {
        const refs = groups[0]!;
        const ids = new Set(refs.map((ref) => ref.id));
        if (ids.size === order.size &&
            refs.length === order.size &&
            refs.every((ref) => ref.type === 'drawable' && order.has(ref.id))) {
            return buildRenderPlan({
                kind: 'group',
                id: null,
                order: 0,
                isolated: false,
                children: refs.map(({ id }) => ({ kind: 'drawable', id })),
            }, order);
        }
    }
    const children = (parent: string | null): RenderNode[] => [
        ...parts
            .filter((p) => p.parentId === parent)
            .map((p): RenderNode => ({
            kind: 'group',
            id: p.id,
            order: rank.get(partOrders.get(p.id)!)!,
            isolated: !!p.offscreen,
            children: children(p.id),
        })),
        ...doc.meshes
            .filter((m) => (looks.find((a) => a.meshId === m.id)?.partId ?? null) === parent)
            .map((m): RenderNode => ({ kind: 'drawable', id: m.id })),
    ];
    return buildRenderPlan({ kind: 'group', id: null, order: 0, isolated: false, children: children(null) }, order);
}
