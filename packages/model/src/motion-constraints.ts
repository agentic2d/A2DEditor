import type { EditorDocument } from './document';

export interface PalmBinding {
    mesh: string;
    shoulder: string;
    end: string;
    side: string;
}

/** Authoring policy, independent of animation curves and of the runtime rig. */
export interface MotionConstraints {
    version: 1;
    enabled: boolean;
    checkFace: boolean;
    checkShoulderHeight: boolean;
    face: string;
    palms: PalmBinding[];
    palmStartsAt: number;
    alphaCutoff: number;
    minSamplesPerSecond: number;
    pixelsPerUnit: number;
    supersample: number;
}

export function createMotionConstraints(): MotionConstraints {
    return {
        version: 1,
        enabled: false,
        checkFace: true,
        checkShoulderHeight: true,
        face: '',
        palms: [],
        palmStartsAt: 0.6,
        alphaCutoff: 0.5,
        minSamplesPerSecond: 60,
        pixelsPerUnit: 255,
        supersample: 2,
    };
}

const applePalms: readonly PalmBinding[] = [
    { mesh: 'hand_z', shoulder: 'bone_bone62', end: 'bone_bone63', side: '画面左侧' },
    { mesh: 'hand_y', shoulder: 'bone_bone64', end: 'bone_bone65', side: '画面右侧' },
    { mesh: 'hand_y2', shoulder: 'bone_bone74', end: 'bone_bone75', side: '画面右侧' },
];

export function isPalmBound(doc: EditorDocument, { mesh, shoulder, end }: Omit<PalmBinding, 'side'>): boolean {
    const rig = doc.authoring;
    if (!rig?.bones.some(b => b.id === shoulder) ||
        !rig.bones.some(b => b.id === end && b.parentId === shoulder)) return false;
    const skin = rig.skins?.find(s => s.meshId === mesh);
    if (skin) return skin.vertices.some(weights => weights.some(w =>
        w.weight > 0 && (w.boneId === shoulder || w.boneId === end)));
    return rig.bones.some(b => (b.id === shoulder || b.id === end) && b.drawableIds.includes(mesh));
}

/** Identify the front rig by the mesh AND bone bindings. Never match a filename or a side rig. */
export function matchesAppleRabbit(doc: EditorDocument): boolean {
    return !!doc.authoring && doc.meshes.some(m => m.id === 'face') &&
        applePalms.every(p => doc.meshes.some(m => m.id === p.mesh) && isPalmBound(doc, p));
}

export function getMotionConstraints(doc: EditorDocument): MotionConstraints | undefined {
    // A saved opt-out must take priority over automatic detection, also after reload.
    if (doc.authoring?.motionConstraints !== undefined) return doc.authoring.motionConstraints;
    if (!matchesAppleRabbit(doc)) return undefined;
    return {
        ...createMotionConstraints(),
        enabled: true,
        face: 'face',
        palms: applePalms.map(p => ({ ...p })),
    };
}

function exact(value: unknown, keys: readonly string[]): boolean {
    return !!value && typeof value === 'object' && !Array.isArray(value) &&
        Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k));
}
const fields = Object.keys(createMotionConstraints());
const id = (s: unknown): s is string => typeof s === 'string' && s.length <= 256;

/**
 * Validate serialized settings on load. Recheck the bindings on save and on every
 * constrained write, so a rig with a deleted mesh can still be opened and repaired.
 */
export function validateMotionConstraints(rules: MotionConstraints, doc?: EditorDocument): void {
    if (!exact(rules, fields) || rules.version !== 1 ||
        typeof rules.enabled !== 'boolean' || typeof rules.checkFace !== 'boolean' ||
        typeof rules.checkShoulderHeight !== 'boolean' || !id(rules.face) ||
        !Array.isArray(rules.palms) || rules.palms.length > 8)
        throw new RangeError('动作约束配置无效，每份工程最多绑定 8 个手掌网格。');
    const { palmStartsAt, alphaCutoff, minSamplesPerSecond, pixelsPerUnit, supersample } = rules;
    if (!Number.isFinite(palmStartsAt) || palmStartsAt <= 0 || palmStartsAt >= 1 ||
        !Number.isFinite(alphaCutoff) || alphaCutoff <= 0 || alphaCutoff > 1 ||
        !Number.isInteger(minSamplesPerSecond) || minSamplesPerSecond < 60 || minSamplesPerSecond > 240 ||
        !Number.isFinite(pixelsPerUnit) || pixelsPerUnit < 1 || pixelsPerUnit > 4096 ||
        !Number.isInteger(supersample) || supersample < 1 || supersample > 4)
        throw new RangeError('动作约束的手掌范围、透明度或采样精度无效。');
    if (rules.enabled) {
        if (!rules.checkFace && !rules.checkShoulderHeight) throw new RangeError('请至少启用一项动作约束。');
        if (!rules.palms.length) throw new RangeError('请至少绑定一个手掌。');
        if (rules.checkFace && (!rules.face.trim() || (doc && !doc.meshes.some(m => m.id === rules.face))))
            throw new RangeError('请选择有效的脸部网格。');
    }
    const seen = new Set<string>();
    for (const p of rules.palms) {
        if (!exact(p, ['mesh', 'shoulder', 'end', 'side']) || !id(p.mesh) || !id(p.shoulder) ||
            !id(p.end) || !id(p.side)) throw new RangeError('手掌绑定格式无效。');
        if (!rules.enabled) continue;
        if (![p.mesh, p.shoulder, p.end, p.side].every(s => s.trim()) || p.shoulder === p.end)
            throw new RangeError('请补全手掌网格、位置、肩骨和末端骨骼。');
        if (seen.has(p.mesh) || (rules.checkFace && p.mesh === rules.face))
            throw new RangeError('手掌网格不能重复，也不能与脸部网格相同。');
        seen.add(p.mesh);
        if (doc && (!doc.meshes.some(m => m.id === p.mesh) || !isPalmBound(doc, p)))
            throw new RangeError(`${p.side}的 ${p.mesh} 绑定无效，请检查蒙皮和肩骨、末端骨骼的父子关系。`);
    }
}
