import { objectBlendBase } from '../../eval/src/object-blend';
import type { EditorDocument } from '../../model/src/document';
import type { ObjectBlendForm, ObjectBlendTarget } from '../../model/src/object-blend';
import { objectBlendReference } from '../../eval/src/object-blend';
export function attachObjectBlendTables(source: EditorDocument, model: {
    deformers: {
        id: string;
        parentId: string | null;
    }[];
    drawables: {
        id: string;
        blendShapes?: unknown[];
        culling?: boolean;
        invertMask?: boolean;
    }[];
    parts: {
        id: string;
        blendShapes?: unknown[];
    }[];
    glues?: {
        id: string;
        blendShapes?: unknown[];
    }[];
    parameters: {
        id: string;
        type?: string;
    }[];
}) {
    const graph = source.authoring!.nativeCascade!, drivers = new Set<string>();
    const defaults = Object.fromEntries(source.parameters.map((p) => [p.id, p.defaultValue]));
    const referenceDoc = {
        ...source,
        authoring: { ...source.authoring!, objectBlendShapes: undefined },
    };
    const sdkForm = (target: ObjectBlendTarget, form: ObjectBlendForm) => {
        if (target.kind === 'glue')
            return { intensity: form.intensity };
        const look = source.authoring!.appearances?.find((a) => a.meshId === target.id);
        const ref = objectBlendReference(referenceDoc, target);
        const result: Record<string, unknown> = {
            opacity: form.opacity ?? ref.opacity ?? 1,
            drawOrder: form.drawOrder ?? ref.drawOrder ?? 0,
            multiplyColor: [...(form.multiply ?? ref.multiply ?? [1, 1, 1]), 1],
            screenColor: [...(form.screen ?? ref.screen ?? [0, 0, 0]), 0],
        };
        if (target.kind === 'mesh') {
            const mesh = source.meshes.find((m) => m.id === target.id)!;
            const native = graph.bindings.some((b) => b.meshId === mesh.id);
            const positions = form.positions ?? ref.positions!;
            result.vertexOffsets = positions.map((v, i) => (v - mesh.forms[0]![i]!) * (native ? 1 : i % 2 ? -1 : 1));
            if (!look)
                result.drawOrder = form.drawOrder ?? ref.drawOrder ?? 0;
        }
        return result;
    };
    for (const shape of source.authoring!.objectBlendShapes ?? []) {
        const target = shape.target;
        if (target.kind === 'part' &&
            !source.authoring!.parts?.find((p) => p.id === target.id)?.offscreen)
            throw new RangeError('Native Part render blend requires isolated surface');
        if (target.kind === 'mesh' && !graph.bindings.some((b) => b.meshId === target.id))
            throw new RangeError('Object blend native export requires explicit native mesh binding');
        const object = target.kind === 'mesh'
            ? model.drawables.find((m) => m.id === target.id)
            : target.kind === 'part'
                ? model.parts.find((p) => p.id === target.id)
                : model.glues?.find((g) => g.id === target.id);
        if (!object)
            throw new RangeError('Missing native object blend output');
        const reference = objectBlendReference(referenceDoc, target), pending = objectBlendBase(source, target, defaults), base = sdkForm(target, pending as ObjectBlendForm), b = shape.binding;
        const forms = b.forms.map((form) => {
            if (!form)
                return base;
            const absolute = { ...reference, ...form } as ObjectBlendForm;
            for (const key of ['opacity', 'drawOrder', 'intensity'] as const)
                if (absolute[key] !== undefined && pending[key] !== undefined)
                    absolute[key] = absolute[key]! + (pending[key]! - reference[key]!);
            for (const key of ['multiply', 'screen'] as const)
                if (absolute[key] && pending[key])
                    absolute[key] = absolute[key]!.map((v, i) => v + pending[key]![i]! - reference[key]![i]!) as unknown as readonly [
                        number,
                        number,
                        number
                    ];
            if (absolute.positions && pending.positions && reference.positions)
                absolute.positions = absolute.positions.map((v, i) => v + pending.positions![i]! - reference.positions![i]!);
            return sdkForm(target, absolute);
        });
        (object.blendShapes ??= []).push({
            parameterId: b.parameterId,
            keys: b.keys,
            neutralValue: b.keys[b.neutralIndex],
            forms,
            constraints: (b.limits ?? []).map((l) => ({
                parameterId: l.parameterId,
                keys: l.points.map((p) => ({ key: p.value, weight: p.weight })),
            })),
        });
        drivers.add(b.parameterId);
    }
    for (const entry of source.authoring!.objectChannelOverrides ?? []) {
        const target = entry.target, object = target.kind === 'mesh'
            ? model.drawables.find((v) => v.id === target.id)
            : target.kind === 'part'
                ? model.parts.find((v) => v.id === target.id)
                : model.glues?.find((v) => v.id === target.id);
        if (!object &&
            target.kind === 'part' &&
            Object.keys(entry.channels).every((k) => k === 'visible'))
            continue;
        if (!object)
            throw new RangeError('Missing native object override output');
        if (entry.channels.visible !== undefined)
            (object as {
                visible?: boolean;
            }).visible = entry.channels.visible;
        if (target.kind === 'mesh') {
            const drawable = model.drawables.find((v) => v.id === target.id)!;
            if (entry.channels.culling !== undefined)
                drawable.culling = entry.channels.culling;
            if (entry.channels.invertMask !== undefined)
                drawable.invertMask = entry.channels.invertMask;
        }
        const grid = (object as {
            grid?: {
                cells: {
                    form: Record<string, unknown>;
                }[];
            };
        }).grid;
        if (!grid)
            continue;
        for (const cell of grid.cells) {
            const c = entry.channels;
            if (c.opacity !== undefined)
                cell.form.opacity = c.opacity;
            if (c.drawOrder !== undefined)
                cell.form.drawOrder = c.drawOrder;
            if (c.intensity !== undefined)
                cell.form.intensity = c.intensity;
            if (c.multiply)
                cell.form.multiplyColor = [...c.multiply, 1];
            if (c.screen)
                cell.form.screenColor = [...c.screen, 0];
        }
    }
    const visibilityDoc = bakeObjectVisibility(source);
    for (const output of model.drawables) {
        const look = visibilityDoc.authoring?.appearances?.find((a) => a.meshId === output.id);
        let visible = look?.visible ?? true;
        let parentId = look?.partId ?? null;
        while (parentId !== null) {
            const parent = visibilityDoc.authoring!.parts!.find((p) => p.id === parentId)!;
            visible &&= parent.visible;
            parentId = parent.parentId;
        }
        (output as {
            visible?: boolean;
        }).visible = visible;
        if (!visible) {
            const grid = (output as {
                grid?: {
                    cells: {
                        form: {
                            opacity?: number;
                        };
                    }[];
                };
            }).grid;
            for (const cell of grid?.cells ?? [])
                cell.form.opacity = 0;
        }
    }
    for (const p of model.parameters)
        if (drivers.has(p.id))
            p.type = 'BLEND_SHAPE';
}
export function bakeObjectVisibility(source: EditorDocument): EditorDocument {
    const doc = structuredClone(source);
    for (const entry of doc.authoring?.objectChannelOverrides ?? []) {
        if (entry.channels.visible === undefined)
            continue;
        const object = entry.target.kind === 'mesh'
            ? doc.authoring?.appearances?.find((a) => a.meshId === entry.target.id)
            : doc.authoring?.parts?.find((p) => p.id === entry.target.id);
        if (object)
            object.visible = entry.channels.visible;
        else if (entry.target.kind === 'mesh') {
            doc.authoring!.appearances = [
                ...(doc.authoring!.appearances ?? []),
                {
                    meshId: entry.target.id,
                    partId: null,
                    visible: entry.channels.visible,
                    opacity: 1,
                    drawOrder: 0,
                    multiply: [1, 1, 1],
                    screen: [0, 0, 0],
                    blend: 'normal',
                },
            ];
        }
    }
    return doc;
}
