import { describe, expect, it } from 'vitest';
import { createEditorDocument, validateDocument, type EditorDocument } from '../packages/model/src/document';
import { createMotionConstraints, getMotionConstraints, matchesAppleRabbit, validateMotionConstraints } from '../packages/model/src/motion-constraints';
import { exportWorkspace, importWorkspace, newWorkspace } from '../packages/formats/src/workspace';

// Only the identifiers and the two-bone bindings matter to preset discovery.
// Synthetic mesh data keeps these tests independent of the original artwork.
function mockRig(): EditorDocument {
    const d = createEditorDocument();
    const arms = [['hand_z', '62', '63'], ['hand_y', '64', '65'], ['hand_y2', '74', '75']] as const;
    const bone = { name: 'test', parameterId: 'angle', minAngle: -1, maxAngle: 1, direction: 1,
        head: [0, 0] as const, tail: [0, -1] as const };
    return {
        ...d,
        meshes: ['face', ...arms.map(([mesh]) => mesh)].map(id => ({ ...d.meshes[0]!, id })),
        authoring: {
            canvas: { width: 512, height: 512 }, layers: [],
            bones: arms.flatMap(([mesh, a, b]) => [
                { ...bone, id: 'bone_bone' + a, parentId: null, drawableIds: [mesh] },
                { ...bone, id: 'bone_bone' + b, parentId: 'bone_bone' + a, drawableIds: [] }
            ]),
        },
    };
}

describe('project motion policy', () => {
    it('auto-enables both rules on the front rig and respects a saved opt-out', () => {
        const d = mockRig();
        expect(matchesAppleRabbit(d)).toBe(true);
        const rules = getMotionConstraints(d)!;
        expect(rules).toMatchObject({ enabled: true, checkFace: true, checkShoulderHeight: true });
        expect(rules.palms.map(p => p.mesh)).toEqual(['hand_z', 'hand_y', 'hand_y2']);
        validateMotionConstraints(rules, d);
        d.authoring!.motionConstraints = { ...rules, enabled: false };
        expect(getMotionConstraints(d)?.enabled).toBe(false);
        rules.palms.length = 0;
        expect(getMotionConstraints(mockRig())?.palms).toHaveLength(3);
    });

    it('does not activate on unrelated projects or mesh names alone', () => {
        expect(getMotionConstraints(createEditorDocument())).toBeUndefined();
        const d = mockRig();
        d.authoring!.bones = d.authoring!.bones.slice(0, -1);
        expect(getMotionConstraints(d)).toBeUndefined();
    });

    it('validates saved metadata and fails closed when a binding goes stale', () => {
        const d = mockRig(), rules = getMotionConstraints(d)!;
        for (const patch of [{ version: 2 }, { unknown: true }, { pixelsPerUnit: Infinity },
            { minSamplesPerSecond: 0 }, { palms: null }, { palms: [null] },
            { palms: [...rules.palms, ...rules.palms] }, { checkFace: false, checkShoulderHeight: false }]) {
            expect(() => validateMotionConstraints(Object.assign({}, rules, patch))).toThrow();
        }
        d.meshes = d.meshes.filter(m => m.id !== 'face');
        validateMotionConstraints(rules);
        expect(() => validateMotionConstraints(rules, d)).toThrow(/脸部/);
        validateMotionConstraints({ ...rules, checkFace: false, face: '' }, d);
    });

    it('round-trips A2DW with settings and an older history node without settings', async () => {
        const before = createEditorDocument(), ws = newWorkspace(before);
        const motionConstraints = { ...createMotionConstraints(), checkShoulderHeight: false };
        ws.history = {
            past: [before], future: [],
            present: { ...before, authoring: { canvas: { width: 512, height: 512 }, layers: [], bones: [], motionConstraints } },
        };
        const loaded = await importWorkspace(await exportWorkspace(ws));
        expect(getMotionConstraints(loaded.history.present)).toEqual(motionConstraints);
        expect(getMotionConstraints(loaded.history.past[0]!)).toBeUndefined();
        expect(() => validateDocument({ ...ws.history.present, authoring: {
            ...ws.history.present.authoring!, motionConstraints: { ...motionConstraints, supersample: 20 },
        } })).toThrow();
    });
});
