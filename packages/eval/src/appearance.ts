import { objectChannelOverrides } from '../../model/src/object-channel-overrides';
import { partBaseDrawOrder } from './object-blend';
import { resolveObjectBlendDeltas, applyObjectBlendChannels, objectBlendBase, } from './object-blend';
import { evaluateCascadeChannels } from './document-cascade';
import type { EditorDocument } from '../../model/src/document';
import { meshAppearance, type MeshAppearance } from '../../model/src/appearance';
import { createGrid } from '../../model/src/grid';
import { gridCorners } from './grid';
export function evaluateAppearance(doc: EditorDocument, meshId: string, parameters: Readonly<Record<string, number>>, stopBeforePart?: string): MeshAppearance {
    const ownPart = doc.authoring?.appearances?.find((v) => v.meshId === meshId)?.partId ?? null;
    const result = meshAppearance(doc, meshId, ownPart ?? stopBeforePart), animation = doc.authoring?.appearanceForms?.find((a) => a.meshId === meshId);
    result.visible =
        objectChannelOverrides(doc, { kind: 'mesh', id: meshId })?.visible ?? result.visible;
    const values = Object.fromEntries(doc.parameters.map((p) => [
        p.id,
        Math.max(p.min, Math.min(p.max, parameters[p.id] ?? p.defaultValue)),
    ]));
    if (animation) {
        const corners = gridCorners(createGrid(animation.axes), values);
        if (!corners)
            result.visible = false;
        else {
            let opacity = 0, drawOrder = 0;
            const multiply: [
                number,
                number,
                number
            ] = [0, 0, 0], screen: [
                number,
                number,
                number
            ] = [0, 0, 0];
            for (const c of corners) {
                const f = animation.forms[c.linearIndex]!;
                opacity += f.opacity * c.weight;
                drawOrder += f.drawOrder * c.weight;
                for (const i of [0, 1, 2] as const) {
                    multiply[i] += f.multiply[i] * c.weight;
                    screen[i] += f.screen[i] * c.weight;
                }
            }
            result.opacity *= opacity;
            result.drawOrder = drawOrder;
            result.multiply = multiply;
            result.screen = screen;
        }
    }
    Object.assign(result, objectChannelOverrides(doc, { kind: 'mesh', id: meshId }));
    Object.assign(result, applyObjectBlendChannels(result, resolveObjectBlendDeltas(doc, { kind: 'mesh', id: meshId }, values)));
    const native = evaluateCascadeChannels(doc, meshId, values);
    result.opacity *= native.opacity;
    result.multiply = result.multiply.map((v, i) => v * native.multiply[i]!) as [
        number,
        number,
        number
    ];
    result.screen = result.screen.map((v, i) => v + native.screen[i]! - v * native.screen[i]!) as [
        number,
        number,
        number
    ];
    let parent = result.partId;
    while (parent !== null && parent !== stopBeforePart) {
        const part = doc.authoring!.parts!.find((p) => p.id === parent)!, forms = doc.authoring?.partForms?.find((f) => f.partId === parent);
        if (doc.authoring?.objectBlendShapes?.some((s) => s.target.kind === 'part' && s.target.id === parent) ||
            objectChannelOverrides(doc, { kind: 'part', id: parent })) {
            const own = applyObjectBlendChannels(objectBlendBase(doc, { kind: 'part', id: parent }, values), resolveObjectBlendDeltas(doc, { kind: 'part', id: parent }, values));
            if (forms &&
                !part.offscreen &&
                objectChannelOverrides(doc, { kind: 'part', id: parent })?.opacity === undefined &&
                !doc.authoring?.objectBlendShapes?.some((s) => s.target.kind === 'part' && s.target.id === parent))
                own.opacity! *= part.opacity;
            result.opacity *= own.opacity!;
            const m: [
                number,
                number,
                number
            ] = [0, 0, 0], s: [
                number,
                number,
                number
            ] = [0, 0, 0];
            for (const i of [0, 1, 2] as const) {
                s[i] = result.screen[i] * own.multiply![i]! * (1 - own.screen![i]!) + own.screen![i]!;
                const gain = result.multiply[i] * (1 - result.screen[i]) * own.multiply![i]! * (1 - own.screen![i]!);
                m[i] = 1 - s[i] > 1e-12 ? gain / (1 - s[i]) : 0;
            }
            result.multiply = m;
            result.screen = s;
        }
        else if (forms) {
            const corners = gridCorners(createGrid(forms.axes), values);
            if (!corners)
                result.opacity = 0;
            else {
                let opacity = 0;
                const multiply: [
                    number,
                    number,
                    number
                ] = [0, 0, 0], screen: [
                    number,
                    number,
                    number
                ] = [0, 0, 0];
                for (const c of corners) {
                    const f = forms.forms[c.linearIndex]!;
                    opacity += f.opacity * c.weight;
                    for (const i of [0, 1, 2] as const) {
                        multiply[i] += (f.multiply?.[i] ?? 1) * c.weight;
                        screen[i] += (f.screen?.[i] ?? 0) * c.weight;
                    }
                }
                result.opacity *= opacity * (part.offscreen ? 1 : part.opacity);
                const m: [
                    number,
                    number,
                    number
                ] = [0, 0, 0], s: [
                    number,
                    number,
                    number
                ] = [0, 0, 0];
                for (const i of [0, 1, 2] as const) {
                    s[i] = result.screen[i] * multiply[i] * (1 - screen[i]) + screen[i];
                    const gain = result.multiply[i] * (1 - result.screen[i]) * multiply[i] * (1 - screen[i]);
                    m[i] = 1 - s[i] > 1e-12 ? gain / (1 - s[i]) : 0;
                }
                result.multiply = m;
                result.screen = s;
            }
        }
        else
            result.opacity *= part.opacity;
        result.visible &&=
            objectChannelOverrides(doc, { kind: 'part', id: part.id })?.visible ?? part.visible;
        parent = part.parentId;
    }
    return result;
}
export function evaluatePartAppearance(doc: EditorDocument, partId: string, parameters: Readonly<Record<string, number>>, stopBeforePart?: string): {
    drawOrder: number;
    visible: boolean;
    opacity: number;
    multiply: [
        number,
        number,
        number
    ];
    screen: [
        number,
        number,
        number
    ];
} {
    let opacity = 1, visible = true, id: string | null = partId;
    let multiply: [
        number,
        number,
        number
    ] = [1, 1, 1], screen: [
        number,
        number,
        number
    ] = [0, 0, 0];
    const values = Object.fromEntries(doc.parameters.map((p) => [
        p.id,
        Math.max(p.min, Math.min(p.max, parameters[p.id] ?? p.defaultValue)),
    ]));
    while (id !== null && id !== stopBeforePart) {
        const part = doc.authoring?.parts?.find((p) => p.id === id);
        if (!part)
            throw new RangeError('Missing Part');
        const forms = doc.authoring?.partForms?.find((f) => f.partId === id);
        visible &&= objectChannelOverrides(doc, { kind: 'part', id: part.id })?.visible ?? part.visible;
        if (doc.authoring?.objectBlendShapes?.some((s) => s.target.kind === 'part' && s.target.id === id) ||
            objectChannelOverrides(doc, { kind: 'part', id })) {
            const channels = applyObjectBlendChannels(objectBlendBase(doc, { kind: 'part', id }, values), resolveObjectBlendDeltas(doc, { kind: 'part', id }, values));
            if (forms &&
                !part.offscreen &&
                objectChannelOverrides(doc, { kind: 'part', id })?.opacity === undefined &&
                !doc.authoring?.objectBlendShapes?.some((s) => s.target.kind === 'part' && s.target.id === id))
                channels.opacity! *= part.opacity;
            opacity *= channels.opacity!;
            const nextM: [
                number,
                number,
                number
            ] = [0, 0, 0], nextS: [
                number,
                number,
                number
            ] = [0, 0, 0];
            for (const i of [0, 1, 2] as const) {
                const m = channels.multiply![i]!, s = channels.screen![i]!;
                nextS[i] = screen[i] * m * (1 - s) + s;
                const gain = multiply[i] * (1 - screen[i]) * m * (1 - s);
                nextM[i] = nextS[i] < 1 ? gain / (1 - nextS[i]) : 0;
            }
            multiply = nextM;
            screen = nextS;
        }
        else {
            const forms = doc.authoring?.partForms?.find((f) => f.partId === id);
            if (forms) {
                const corners = gridCorners(createGrid(forms.axes), values);
                if (!corners)
                    visible = false;
                else {
                    let alpha = 0;
                    const m: [
                        number,
                        number,
                        number
                    ] = [0, 0, 0], s: [
                        number,
                        number,
                        number
                    ] = [0, 0, 0];
                    for (const c of corners) {
                        const f = forms.forms[c.linearIndex]!;
                        alpha += f.opacity * c.weight;
                        for (const i of [0, 1, 2] as const) {
                            m[i] += (f.multiply?.[i] ?? 1) * c.weight;
                            s[i] += (f.screen?.[i] ?? 0) * c.weight;
                        }
                    }
                    opacity *= alpha;
                    const nextM: [
                        number,
                        number,
                        number
                    ] = [0, 0, 0], nextS: [
                        number,
                        number,
                        number
                    ] = [0, 0, 0];
                    for (const i of [0, 1, 2] as const) {
                        nextS[i] = screen[i] * m[i] * (1 - s[i]) + s[i];
                        const gain = multiply[i] * (1 - screen[i]) * m[i] * (1 - s[i]);
                        nextM[i] = nextS[i] < 1 ? gain / (1 - nextS[i]) : 0;
                    }
                    multiply = nextM;
                    screen = nextS;
                }
            }
            else
                opacity *= part.opacity;
        }
        id = part.parentId;
    }
    const drawOrder = (objectChannelOverrides(doc, { kind: 'part', id: partId })?.drawOrder ??
        partBaseDrawOrder(doc, partId, values)) +
        (resolveObjectBlendDeltas(doc, { kind: 'part', id: partId }, values).drawOrder ?? 0);
    return { visible, opacity, multiply, screen, drawOrder };
}
