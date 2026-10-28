import { COLOR_MODES, ALPHA_MODES, type PartComposite } from './composite';
import { createGrid } from './grid';
import type { EditorDocument } from './document';
export interface AppearanceForm {
    opacity: number;
    drawOrder: number;
    multiply: RGB;
    screen: RGB;
}
export interface AppearanceForms {
    meshId: string;
    axes: readonly {
        parameterId: string;
        keys: readonly number[];
    }[];
    forms: readonly AppearanceForm[];
}
export interface PartForms {
    partId: string;
    axes: readonly {
        parameterId: string;
        keys: readonly number[];
    }[];
    forms: readonly {
        opacity: number;
        multiply?: RGB;
        screen?: RGB;
    }[];
}
export type RGB = readonly [
    number,
    number,
    number
];
export interface Part {
    drawOrder?: number;
    composite?: PartComposite;
    offscreen?: boolean;
    groupMode?: 'pass-through' | 'isolated';
    enabled?: boolean;
    id: string;
    name: string;
    parentId: string | null;
    visible: boolean;
    opacity: number;
}
export interface MeshAppearance {
    meshId: string;
    partId: string | null;
    visible: boolean;
    opacity: number;
    drawOrder: number;
    multiply: RGB;
    screen: RGB;
    blend: 'normal' | 'additive' | 'multiplicative';
}
export function validateAppearance(doc: EditorDocument): void {
    const a = doc.authoring;
    if (!a)
        return;
    const parts = a.parts ?? [], looks = a.appearances ?? [];
    if (!Array.isArray(parts) || !Array.isArray(looks) || parts.length > 256 || looks.length > 256)
        throw new RangeError('Appearance budget');
    const exact = (v: unknown, keys: string[]) => {
        if (!v ||
            typeof v !== 'object' ||
            Array.isArray(v) ||
            Object.keys(v).sort().join('|') !== keys.sort().join('|'))
            throw new RangeError('Invalid appearance fields');
    };
    const alpha = (v: number) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
    const ids = new Set([
        ...doc.parameters,
        ...doc.rotations,
        ...doc.meshes,
        ...(doc.textures ?? []),
        ...a.bones,
        ...a.layers,
        ...(a.chains ?? []),
        ...(a.poses ?? []),
    ].map((n) => n.id));
    for (const p of parts) {
        if (p.composite &&
            (!p.offscreen ||
                Object.keys(p.composite).some((k) => !['alpha', 'color', 'maskedBy', 'invertMask'].includes(k)) ||
                !COLOR_MODES.includes(p.composite.color) ||
                !ALPHA_MODES.includes(p.composite.alpha)))
            throw new RangeError('Invalid Part composite');
        if (p.composite?.maskedBy &&
            (!Array.isArray(p.composite.maskedBy) ||
                p.composite.maskedBy.length > 64 ||
                new Set(p.composite.maskedBy).size !== p.composite.maskedBy.length ||
                p.composite.maskedBy.some((id: string) => !doc.meshes.some((m) => m.id === id))))
            throw new RangeError('Invalid Part mask sources');
        if (p.composite?.invertMask !== undefined && typeof p.composite.invertMask !== 'boolean')
            throw new RangeError('Invalid Part mask inversion');
        if (p.offscreen !== undefined && typeof p.offscreen !== 'boolean')
            throw new RangeError('Invalid offscreen');
        exact(p, p.offscreen === undefined
            ? [
                'id',
                'name',
                'parentId',
                'visible',
                'opacity',
                ...(p.composite ? ['composite'] : []),
                ...(p.drawOrder !== undefined ? ['drawOrder'] : []),
            ]
            : [
                'id',
                'name',
                'parentId',
                'visible',
                'opacity',
                'offscreen',
                ...(p.groupMode !== undefined ? ['groupMode'] : []),
                ...(p.enabled !== undefined ? ['enabled'] : []),
                ...(p.composite ? ['composite'] : []),
                ...(p.drawOrder !== undefined ? ['drawOrder'] : []),
            ]);
        if (typeof p.id !== 'string' ||
            !p.id ||
            p.id.length > 240 ||
            ids.has(p.id) ||
            typeof p.name !== 'string' ||
            typeof p.visible !== 'boolean' ||
            !alpha(p.opacity) ||
            (p.drawOrder !== undefined &&
                (typeof p.drawOrder !== 'number' || !Number.isFinite(p.drawOrder))))
            throw new RangeError('Invalid part');
        ids.add(p.id);
    }
    for (const p of parts) {
        const seen = new Set([p.id]);
        let parent = p.parentId;
        while (parent !== null) {
            const n = parts.find((p) => p.id === parent);
            if (!n || seen.has(parent))
                throw new RangeError('Part cycle or missing parent');
            seen.add(parent);
            parent = n.parentId;
        }
    }
    const partAnimations = a.partForms ?? [];
    if (!Array.isArray(partAnimations) || partAnimations.length > 256)
        throw new RangeError('Part animation budget');
    const animatedParts = new Set<string>();
    for (const animation of partAnimations) {
        exact(animation, ['partId', 'axes', 'forms']);
        if (!parts.some((p) => p.id === animation.partId) ||
            animatedParts.has(animation.partId) ||
            !Array.isArray(animation.axes) ||
            animation.axes.length > 4 ||
            !Array.isArray(animation.forms) ||
            animation.forms.length > 256)
            throw new RangeError('Invalid part animation');
        animatedParts.add(animation.partId);
        for (const axis of animation.axes) {
            exact(axis, ['parameterId', 'keys']);
            const p = doc.parameters.find((p) => p.id === axis.parameterId);
            if (!p ||
                !Array.isArray(axis.keys) ||
                !axis.keys.length ||
                axis.keys.length > 32 ||
                axis.keys.some((k: unknown) => typeof k !== 'number' || !Number.isFinite(k) || k < p.min || k > p.max))
                throw new RangeError('Invalid part axis');
        }
        if (createGrid(animation.axes).cellCount !== animation.forms.length)
            throw new RangeError('Part form coverage');
        for (const f of animation.forms) {
            exact(f, [
                'opacity',
                ...(f.multiply !== undefined ? ['multiply'] : []),
                ...(f.screen !== undefined ? ['screen'] : []),
            ]);
            for (const c of [f.multiply, f.screen])
                if (c !== undefined && (!Array.isArray(c) || c.length !== 3 || !c.every(alpha)))
                    throw new RangeError('Invalid part RGB');
            if (!alpha(f.opacity))
                throw new RangeError('Invalid part opacity');
        }
    }
    const animated = new Set<string>();
    const animations = a.appearanceForms ?? [];
    if (!Array.isArray(animations) || animations.length > 256)
        throw new RangeError('Appearance keyform budget');
    for (const animation of animations) {
        exact(animation, ['meshId', 'axes', 'forms']);
        if (!doc.meshes.some((m) => m.id === animation.meshId) ||
            animated.has(animation.meshId) ||
            !Array.isArray(animation.axes) ||
            animation.axes.length > 4 ||
            !Array.isArray(animation.forms) ||
            animation.forms.length > 256)
            throw new RangeError('Invalid appearance animation');
        animated.add(animation.meshId);
        for (const axis of animation.axes) {
            exact(axis, ['parameterId', 'keys']);
            const p = doc.parameters.find((p) => p.id === axis.parameterId);
            if (!p ||
                !Array.isArray(axis.keys) ||
                !axis.keys.length ||
                axis.keys.length > 32 ||
                axis.keys.some((k: unknown) => typeof k !== 'number' || !Number.isFinite(k) || k < p.min || k > p.max))
                throw new RangeError('Invalid appearance axis');
        }
        if (createGrid(animation.axes).cellCount !== animation.forms.length)
            throw new RangeError('Appearance form coverage');
        for (const f of animation.forms) {
            exact(f, ['opacity', 'drawOrder', 'multiply', 'screen']);
            if (!alpha(f.opacity) || !Number.isFinite(f.drawOrder) || Math.abs(f.drawOrder) > 1e6)
                throw new RangeError('Invalid appearance form');
            for (const c of [f.multiply, f.screen])
                if (!Array.isArray(c) || c.length !== 3 || !c.every(alpha))
                    throw new RangeError('Invalid form RGB');
        }
    }
    const meshes = new Set<string>();
    for (const m of looks) {
        exact(m, [
            'meshId',
            'partId',
            'visible',
            'opacity',
            'drawOrder',
            'multiply',
            'screen',
            'blend',
        ]);
        if (!doc.meshes.some((mesh) => mesh.id === m.meshId) ||
            meshes.has(m.meshId) ||
            (m.partId !== null && !parts.some((p) => p.id === m.partId)) ||
            typeof m.visible !== 'boolean' ||
            !alpha(m.opacity) ||
            typeof m.drawOrder !== 'number' ||
            !Number.isFinite(m.drawOrder) ||
            Math.abs(m.drawOrder) > 1e6 ||
            !['normal', 'additive', 'multiplicative'].includes(m.blend))
            throw new RangeError('Invalid mesh appearance');
        meshes.add(m.meshId);
        for (const c of [m.multiply, m.screen])
            if (!Array.isArray(c) || c.length !== 3 || !c.every(alpha))
                throw new RangeError('Invalid RGB color');
    }
}
export function meshAppearance(doc: EditorDocument, meshId: string, stopBeforePart?: string): MeshAppearance {
    const m = doc.authoring?.appearances?.find((m) => m.meshId === meshId);
    const result: MeshAppearance = m
        ? { ...m }
        : {
            meshId,
            partId: null,
            visible: true,
            opacity: 1,
            drawOrder: 0,
            multiply: [1, 1, 1],
            screen: [0, 0, 0],
            blend: 'normal',
        };
    let parent = result.partId;
    while (parent !== null && parent !== stopBeforePart) {
        const p = doc.authoring!.parts!.find((p) => p.id === parent)!;
        result.visible &&= p.visible;
        result.opacity *= p.opacity;
        parent = p.parentId;
    }
    return result;
}
