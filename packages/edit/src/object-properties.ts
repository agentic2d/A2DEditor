import { moveBoneJoints } from './bone-joints';
import type { EditorKernel } from './kernel';
import type { EditorDocument } from '../../model/src/document';
import type { RGB } from '../../model/src/appearance';
import type { MeshMask } from '../../model/src/masking';
function colorHex(color: RGB): string {
    return ('#' +
        color
            .map((v) => Math.round(v * 255)
            .toString(16)
            .padStart(2, '0'))
            .join(''));
}
function parseColor(value: PropertyValue): RGB {
    if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value))
        throw new RangeError('请输入六位十六进制颜色');
    const channel = (start: number) => Number.parseInt(value.slice(start, start + 2), 16) / 255;
    return [channel(1), channel(3), channel(5)];
}
function maskCommand(doc: EditorDocument, meshId: string, patch: Partial<Omit<MeshMask, 'meshId'>>) {
    const mask = {
        meshId,
        maskedBy: [],
        invert: false,
        culling: false,
        ...doc.authoring?.masks?.find((m) => m.meshId === meshId),
        ...patch,
    };
    return !mask.maskedBy.length && !mask.invert && !mask.culling
        ? { type: 'mask.remove' as const, meshId }
        : { type: 'mask.put' as const, mask };
}
export function setMaskSources(kernel: EditorKernel, revision: number, meshId: string, maskedBy: string[]) {
    const doc = kernel.inspect().document;
    kernel.execute(revision, [
        maskCommand(doc, meshId, { maskedBy, ...(!maskedBy.length ? { invert: false } : {}) }),
    ]);
}
export type PropertyValue = string | number | boolean | null;
export function objectProperties(doc: EditorDocument, id: string): Record<string, PropertyValue> {
    const mesh = doc.meshes.find((n) => n.id === id);
    if (mesh) {
        const appearance = doc.authoring?.appearances?.find((n) => n.meshId === id);
        const mask = doc.authoring?.masks?.find((m) => m.meshId === id);
        return {
            type: 'mesh',
            blend: appearance?.blend ?? 'normal',
            multiply: colorHex(appearance?.multiply ?? [1, 1, 1]),
            screen: colorHex(appearance?.screen ?? [0, 0, 0]),
            culling: mask?.culling ?? false,
            ...(mask?.maskedBy.length ? { invert: mask.invert } : {}),
            ...(doc.authoring?.skins?.some((s) => s.meshId === id)
                ? { skinMode: doc.authoring.skins.find((s) => s.meshId === id)!.mode ?? 'linear' }
                : {}),
            id,
            parentId: mesh.parentId,
            textureId: mesh.textureId ?? null,
            vertices: mesh.forms[0]!.length / 2,
            opacity: appearance?.opacity ?? 1,
            visible: appearance?.visible ?? true,
            drawOrder: appearance?.drawOrder ?? 0,
        };
    }
    const rotation = doc.rotations.find((n) => n.id === id);
    if (rotation)
        return { type: 'rotation', id, parentId: rotation.parentId, ...rotation.transform };
    const part = doc.authoring?.parts?.find((n) => n.id === id);
    if (part)
        return {
            type: 'part',
            id,
            name: part.name,
            parentId: part.parentId,
            opacity: part.opacity,
            visible: part.visible,
        };
    const layer = doc.authoring?.layers.find((n) => n.id === id);
    if (layer)
        return {
            type: 'source',
            id,
            name: layer.name,
            parentId: layer.parentId,
            opacity: layer.opacity,
            visible: layer.visible,
        };
    const bone = doc.authoring?.bones.find((n) => n.id === id);
    if (bone)
        return {
            type: 'bone',
            id,
            name: bone.name,
            parentId: bone.parentId,
            parameterId: bone.parameterId,
            direction: bone.direction,
            minAngle: bone.minAngle,
            maxAngle: bone.maxAngle,
            headX: bone.head[0],
            headY: bone.head[1],
            tailX: bone.tail[0],
            tailY: bone.tail[1],
            drawableCount: bone.drawableIds.length,
        };
    const native = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    if (native)
        return {
            type: `native-${native.type}`,
            id,
            parentId: native.parentId,
            enabled: native.enabled ?? true,
            visible: native.visible ?? true,
            ...(native.type === 'warp'
                ? {
                    bilinear: native.bilinear ?? true,
                    rows: native.rows ?? 0,
                    cols: native.columns ?? 0,
                }
                : { baseAngle: native.baseAngle ?? 0 }),
            formCount: native.grid.cells.length,
            coordinateSpace: 'cubism-y-down',
        };
    const warp = doc.authoring?.warps?.find((n) => n.id === id);
    if (warp)
        return {
            type: 'legacy-warp',
            ...(doc.authoring?.nativeCascade ? { editing: '使用变形器层级时，此变形器只读。' } : {}),
            id,
            parentId: warp.parentId,
            bilinear: warp.bilinear,
            cols: warp.cols,
            rows: warp.rows,
            left: warp.bounds[0],
            top: warp.bounds[1],
            right: warp.bounds[2],
            bottom: warp.bounds[3],
            meshCount: warp.meshIds.length,
        };
    const physics = doc.rigPhysics?.groups.find((n) => n.id === id);
    if (physics)
        return {
            type: 'physics',
            id,
            name: physics.name,
            inputs: physics.inputs.length,
            outputs: physics.outputs.length,
            segments: physics.segments.length,
            fps: doc.rigPhysics?.fps ?? null,
            editing: '使用下方类型属性编辑完整物理配置',
        };
    return { id, type: 'unknown' };
}
export function editableProperty(type: PropertyValue | undefined, key: string): boolean {
    if (type === 'mesh' &&
        ['skinMode', 'blend', 'multiply', 'screen', 'culling', 'invert'].includes(key))
        return true;
    if (type === 'bone')
        return [
            'name',
            'headX',
            'headY',
            'tailX',
            'tailY',
            'direction',
            'minAngle',
            'maxAngle',
        ].includes(key);
    if (type === 'legacy-warp')
        return ['bilinear', 'left', 'top', 'right', 'bottom'].includes(key);
    if (type === 'native-warp')
        return ['enabled', 'visible', 'bilinear'].includes(key);
    if (type === 'native-rotation')
        return ['enabled', 'visible', 'baseAngle'].includes(key);
    return ((['mesh', 'part', 'source'].includes(String(type)) && ['opacity', 'visible'].includes(key)) ||
        (['part', 'source'].includes(String(type)) && key === 'name') ||
        (type === 'mesh' && key === 'drawOrder') ||
        (type === 'rotation' && ['angleDegrees', 'scale', 'flipX', 'flipY', 'ox', 'oy'].includes(key)));
}
export function setObjectProperty(kernel: EditorKernel, ids: readonly string[], key: string, value: PropertyValue) {
    const before = kernel.inspect(), doc = before.document;
    if (ids.length && ['headX', 'headY', 'tailX', 'tailY'].includes(key)) {
        if (typeof value !== 'number' || !Number.isFinite(value))
            throw new RangeError('Invalid property value');
        const end = key.startsWith('head') ? 'head' : 'tail';
        const next = moveBoneJoints(doc, ids.map((id) => {
            const b = doc.authoring?.bones.find((b) => b.id === id);
            if (!b)
                throw new RangeError('Unsupported property');
            const [x, y] = b[end];
            return { id, end, point: key.endsWith('X') ? [value, y] : [x, value] };
        }));
        kernel.commitPrepared(before.revision, next, 'Move bone joint');
        return;
    }
    const nativeIds = ids.filter((id) => String(objectProperties(doc, id).type).startsWith('native-'));
    const commands = ids
        .filter((id) => !nativeIds.includes(id))
        .map((id) => {
        const properties = objectProperties(doc, id);
        if (properties.editing ||
            !editableProperty(properties.type, key) ||
            typeof value !== typeof properties[key])
            throw new RangeError('Unsupported property');
        if (typeof value === 'number' &&
            (!Number.isFinite(value) ||
                (key === 'opacity' && (value < 0 || value > 1)) ||
                (key === 'scale' && value <= 0)))
            throw new RangeError('Invalid property value');
        if (properties.type === 'mesh' && key === 'skinMode') {
            const skin = doc.authoring?.skins?.find((s) => s.meshId === id);
            if (!skin || !['linear', 'joint-angle'].includes(String(value)))
                throw new RangeError('Invalid skin mode');
            return {
                type: 'skin.put',
                skin: { ...skin, mode: value as 'linear' | 'joint-angle' },
            } as import('./commands/types').EditCommand;
        }
        if (properties.type === 'bone') {
            const bone = doc.authoring!.bones.find((n) => n.id === id)!;
            return { type: 'bone.put', bone: { ...bone, [key]: value } };
        }
        if (properties.type === 'legacy-warp') {
            const warp = doc.authoring!.warps!.find((n) => n.id === id)!;
            const bounds = [...warp.bounds], index = ['left', 'top', 'right', 'bottom'].indexOf(key);
            if (index >= 0)
                bounds[index] = value as number;
            return {
                type: 'warp.put',
                value: { ...warp, bounds, ...(key === 'bilinear' ? { bilinear: value } : {}) },
            };
        }
        if (properties.type === 'mesh' && (key === 'culling' || key === 'invert'))
            return maskCommand(doc, id, { [key]: value });
        if (properties.type === 'mesh')
            return {
                type: 'appearance.put',
                appearance: {
                    meshId: id,
                    opacity: 1,
                    visible: true,
                    drawOrder: 0,
                    partId: null,
                    multiply: [1, 1, 1],
                    screen: [0, 0, 0],
                    blend: 'normal',
                    ...doc.authoring?.appearances?.find((n) => n.meshId === id),
                    [key]: key === 'multiply' || key === 'screen' ? parseColor(value) : value,
                },
            };
        if (properties.type === 'part')
            return {
                type: 'part.put',
                part: { ...doc.authoring!.parts!.find((n) => n.id === id), [key]: value },
            };
        if (properties.type === 'source')
            return { type: 'layer.update', layerId: id, [key]: value };
        const rotation = doc.rotations.find((n) => n.id === id)!;
        return {
            type: 'rotation.put',
            rotation: { ...rotation, transform: { ...rotation.transform, [key]: value } },
        };
    });
    const batch: unknown[] = [...commands];
    if (nativeIds.length) {
        for (const id of nativeIds)
            if (!editableProperty(objectProperties(doc, id).type, key) ||
                typeof value !== typeof objectProperties(doc, id)[key])
                throw new RangeError('Unsupported property');
        if (typeof value === 'number' && !Number.isFinite(value))
            throw new RangeError('Invalid property value');
        batch.push({
            type: 'native_cascade.put',
            cascade: {
                ...doc.authoring!.nativeCascade!,
                deformers: doc.authoring!.nativeCascade!.deformers.map((n) => nativeIds.includes(n.id) ? { ...n, [key]: value } : n),
            },
        });
    }
    if (batch.length)
        kernel.executeInput(before.revision, batch);
}
