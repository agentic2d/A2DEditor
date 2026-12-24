import { describe, expect, it } from 'vitest';
import type { Bone } from '../packages/model/src/authoring';
import type { EditableMesh, EditorDocument } from '../packages/model/src/document';
import type { MotionKey } from '../packages/model/src/motion';
import { createMotionConstraints, type MotionConstraints } from '../packages/model/src/motion-constraints';
import { evaluateMotionConstraints } from '../packages/eval/src/motion-constraints';

const rules: MotionConstraints = {
    ...createMotionConstraints(), enabled: true, face: 'face', pixelsPerUnit: 64,
    palms: [{ mesh: 'hand', shoulder: 'shoulder', end: 'tip', side: '左' }],
};
function key(time: number, value: number): MotionKey {
    return { time, value, interpolation: 'stepped', inHandle: [0, 0], outHandle: [0, 0] };
}
function quad(id: string, halfWidth: number, minY: number, maxY: number): EditableMesh {
    return {
        id, textureId: id + '-texture', parentId: null, grid: { axes: [], cellCount: 1 },
        forms: [Float32Array.of(-halfWidth, minY, halfWidth, minY, halfWidth, maxY, -halfWidth, maxY)],
        uvs: Float32Array.of(0, 1, 1, 1, 1, 0, 0, 0),
        indices: Uint16Array.of(0, 1, 2, 2, 3, 0),
    };
}
function fixture(keys = [key(0, 0), key(0.009, 180), key(0.01, 0)]): EditorDocument {
    const bone: Bone = {
        id: 'shoulder', name: 'shoulder', parentId: null, parameterId: 'angle', direction: 1,
        head: [0, 0], tail: [0, -0.25], minAngle: -180, maxAngle: 180, drawableIds: [],
    };
    return {
        schemaVersion: 1, rotations: [],
        parameters: [
            { id: 'angle', min: -180, max: 180, defaultValue: 0 },
            { id: 'fixed', min: 0, max: 1, defaultValue: 0 },
        ],
        // The face is drawn AFTER the hand. A palm hidden by the face still counts.
        meshes: [quad('hand', 0.065, -0.5, 0), quad('face', 0.2, 0.2, 0.6)],
        textures: ['hand', 'face'].map(id => ({
            id: id + '-texture', width: 2, height: 2, rgba: new Uint8Array(16).fill(255),
        })),
        authoring: {
            canvas: { width: 128, height: 128 }, layers: [],
            bones: [
                { ...bone, id: 'tip', parentId: 'shoulder', parameterId: 'fixed',
                    head: [0, -0.25], tail: [0, -0.5], drawableIds: ['hand'] },
                bone,
                { ...bone, id: 'head', parameterId: 'fixed', drawableIds: ['face'] },
            ],
            motions: [{ id: 'hug', name: '抱抱', fps: 30, loop: true, duration: 0.05,
                curves: [{ parameterId: 'angle', keys }] }],
        },
    };
}

describe('motion constraints on posed silhouettes', () => {
    it('checks off-grid keys even when the palm is behind the face', () => {
        const report = evaluateMotionConstraints(fixture(), 'hug', rules);
        expect(report.accepted).toBe(false);
        expect(report.poses).toBe(6);
        expect(report.violations).toEqual([
            { code: 'hand-face', side: '左', mesh: 'hand', samples: 1, peak: 1,
                firstSeconds: 0.009, lastSeconds: 0.009, peakSeconds: 0.009 },
            { code: 'above-shoulder', side: '左', mesh: 'hand', samples: 1, peak: 32,
                firstSeconds: 0.009, lastSeconds: 0.009, peakSeconds: 0.009 },
        ]);
    });
    it('samples the unwrapped final key and does not require a face for shoulder checks', () => {
        const doc = fixture([key(0, 0), key(0.05, 180)]);
        const result = evaluateMotionConstraints(doc, 'hug', { ...rules, checkFace: false, face: '' });
        expect(result.violations).toMatchObject([{ code: 'above-shoulder', peakSeconds: 0.05 }]);
    });
    it('uses bilinear texture alpha instead of triangle bounds', () => {
        const doc = fixture();
        const face = doc.textures![1]!;
        face.rgba[3] = face.rgba[11] = 0;
        const testFace = { ...rules, checkShoulderHeight: false };
        const [violation] = evaluateMotionConstraints(doc, 'hug', testFace).violations;
        expect(violation!.peak).toBeGreaterThan(0.4);
        expect(violation!.peak).toBeLessThan(0.6);
    });
    it('checks the visible hand variant when the original drawing fades out', () => {
        const doc = fixture();
        doc.meshes = [...doc.meshes, { ...doc.meshes[0]!, id: 'alternate' }];
        doc.authoring!.bones[0]!.drawableIds = ['hand', 'alternate'];
        doc.authoring!.objectBlendShapes = [{
            id: 'fade', target: { kind: 'mesh', id: 'hand' },
            binding: { parameterId: 'angle', keys: [0, 180], neutralIndex: 0, forms: [null, { opacity: 0 }] },
        }];
        const test = { ...rules, palms: [...rules.palms, { ...rules.palms[0]!, mesh: 'alternate' }] };
        const report = evaluateMotionConstraints(doc, 'hug', test);
        expect(report.violations).toMatchObject([
            { code: 'hand-face', mesh: 'alternate' },
            { code: 'above-shoulder', mesh: 'alternate' },
        ]);
    });
    it('moves the shoulder with a translated mesh without falsely counting a raised arm', () => {
        const doc = fixture([key(0, 0)]);
        const positions = Array.from(doc.meshes[0]!.forms[0]!, (x, i) => i % 2 ? x + 0.75 : x);
        doc.authoring!.objectBlendShapes = [{
            id: 'translation', target: { kind: 'mesh', id: 'hand' },
            binding: { parameterId: 'fixed', keys: [0, 1], neutralIndex: 0, forms: [null, { positions }] },
        }];
        doc.authoring!.motions![0]!.curves = [{ parameterId: 'fixed', keys: [key(0, 1)] }];
        const result = evaluateMotionConstraints(doc, 'hug', rules);
        expect(result.violations).toMatchObject([{ code: 'hand-face' }]);
    });
    it('fails closed for missing poses or broken bindings, and honors a disabled policy', () => {
        const doc = fixture();
        expect(() => evaluateMotionConstraints(doc, 'missing', rules)).toThrow(/找不到有效动作/);
        expect(() => evaluateMotionConstraints(doc, 'hug', {
            ...rules, palms: [{ ...rules.palms[0]!, end: 'head' }],
        })).toThrow(/绑定/);
        expect(evaluateMotionConstraints(doc, 'hug', { ...rules, enabled: false })).toMatchObject({
            accepted: true, poses: 0, violations: [],
        });
    });
});
