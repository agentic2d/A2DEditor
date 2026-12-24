import { describe, expect, it } from 'vitest';
import { exportWorkspace, newWorkspace } from '../packages/formats/src/workspace';
import type { EditorDocument } from '../packages/model/src/document';
import { createMotionConstraints } from '../packages/model/src/motion-constraints';
import type { MotionClip } from '../packages/model/src/motion';
import { createMcpHandler } from '../packages/edit/src/mcp';
import { MotionConstraintError } from '../packages/edit/src/motion-guard';
import { EditorSession } from '../packages/edit/src/session';
import { EditorWorkspace } from '../packages/edit/src/workspace';

const rules = {
    ...createMotionConstraints(), enabled: true, pixelsPerUnit: 32, face: 'face',
    palms: [{ mesh: 'hand', shoulder: 'arm', end: 'wrist', side: '右侧' }],
};

function clip(id: string, value: number): MotionClip {
    return {
        id, name: id, duration: 0.1, loop: false,
        curves: [{ parameterId: 'angle', keys: [
            { time: 0, value, interpolation: 'linear', inHandle: [0, 0], outHandle: [1, 0] },
        ] }],
    };
}

// Two opaque rectangles. The hand rests below the shoulder and reaches the
// face when rotated 180 degrees. The original file includes a legacy collision.
function rig(): EditorDocument {
    const bone = { direction: 1, minAngle: -180, maxAngle: 180 };
    const mesh = (id: string, bottom: number, top: number) => ({
        id, parentId: null, textureId: 'white', grid: { axes: [], cellCount: 1 },
        uvs: Float32Array.of(0, 0, 1, 0, 1, 1, 0, 1),
        indices: Uint16Array.of(0, 1, 2, 0, 2, 3),
        forms: [Float32Array.of(-0.15, bottom, 0.15, bottom, 0.15, top, -0.15, top)],
    });
    return {
        schemaVersion: 1, rotations: [],
        parameters: ['angle', 'fixed'].map(id => ({ id, min: -180, max: 180, defaultValue: 0 })),
        meshes: [mesh('face', 0.55, 1.1), mesh('hand', -1, 0)],
        textures: [{ id: 'white', width: 1, height: 1, rgba: Uint8Array.of(255, 255, 255, 255) }],
        authoring: {
            canvas: { width: 64, height: 64 }, layers: [],
            bones: [
                { ...bone, id: 'arm', name: 'arm', head: [0, 0], tail: [0, -0.5],
                    parentId: null, parameterId: 'angle', drawableIds: ['hand'] },
                { ...bone, id: 'wrist', name: 'wrist', head: [0, -0.5], tail: [0, -1],
                    parentId: 'arm', parameterId: 'fixed', drawableIds: [] },
                { ...bone, id: 'head', name: 'head', head: [0, 0], tail: [0, 1],
                    parentId: null, parameterId: 'fixed', drawableIds: ['face'] },
            ],
            motions: [clip('old', 180), clip('idle', 0)],
            motionConstraints: rules,
        },
    };
}

function rpc(kernel: EditorWorkspace, session?: EditorSession) {
    const handler = createMcpHandler(kernel, undefined, undefined, session);
    return async (name: string, args: object) => {
        const res = await handler(new Request('http://localhost/mcp', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
        }));
        const { result } = await res.json();
        return JSON.parse(result.content[0].text);
    };
}
const put = (id: string, angle: number) => ({ type: 'motion.put', motion: clip(id, angle) });

describe('MCP motion constraints', () => {
    it('reports both violations, publishes no changes and permits an atomic correction', async () => {
        const kernel = new EditorWorkspace('demo', rig()), call = rpc(kernel);
        expect((await call('inspect', { scope: 'project' })).motionConstraints).toEqual(rules);
        const before = kernel.journal();
        const rejected = await call('workspace.execute', { revision: 0, commands: [put('ok', 0), put('bad', 180)] });
        expect(rejected.code).toBe('MOTION_CONSTRAINT');
        expect(rejected.report.motion).toBe('bad');
        expect(rejected.report.violations).toEqual(expect.arrayContaining([
            expect.objectContaining({ code: 'hand-face', side: '右侧', mesh: 'hand', firstSeconds: 0 }),
            expect.objectContaining({ code: 'above-shoulder', peakSeconds: 0 }),
        ]));
        expect(kernel.journal()).toEqual(before);
        expect(kernel.inspect().revision).toBe(0);
        const repaired = await call('workspace.execute', { revision: 0, commands: [put('new', 180), {
            type: 'motion.keys', motionId: 'new', edit: { action: 'pose', values: { angle: 0 }, time: 0 },
        }] });
        expect(repaired.revision).toBe(1);
        expect(kernel.history()).toHaveLength(2);
    });

    it('leaves unrelated clips alone while checking indirect edits and auto-key recording', async () => {
        const kernel = new EditorWorkspace('demo', rig());
        const session = new EditorSession(kernel), call = rpc(kernel, session);
        const change = (id: string, max: number) =>
            call('parameter', { request: { mode: 'update', parameter_id: id, state: kernel.inspect().head, max } });
        expect((await change('fixed', 170)).revision).toBe(1);
        expect((await change('angle', 179)).code).toBe('MOTION_CONSTRAINT');
        session.configureAutoKey({ motionId: 'idle', time: 0 });
        const before = session.inspect();
        const rejected = await call('workspace.session', {
            sessionRevision: before.revision, patch: { parameters: { angle: 180 } },
        });
        expect(rejected.code).toBe('MOTION_CONSTRAINT');
        expect(session.inspect()).toEqual(before);
        expect(kernel.inspect().revision).toBe(1);
        session.dispose();
    });

    it('allows initial file import but rejects an MCP restore that strips active rules', async () => {
        const kernel = new EditorWorkspace('empty', { schemaVersion: 1, parameters: [], meshes: [], rotations: [] });
        const handler = createMcpHandler(kernel), file = newWorkspace(rig());
        const upload = async (revision: number) => handler(new Request(
            'http://localhost/imports/a2dw?revision=' + revision, {
                method: 'POST', headers: { 'content-type': 'application/octet-stream' },
                body: Uint8Array.from(await exportWorkspace(file)),
            }));
        expect((await upload(0)).status).toBe(200);
        expect(kernel.inspect().document.authoring?.motionConstraints).toEqual(rules);
        delete file.history.present.authoring!.motionConstraints;
        expect((await upload(1)).status).toBe(422);
        const base64 = Buffer.from(await exportWorkspace(file)).toString('base64');
        expect((await rpc(kernel)('workspace.restore', { revision: 1, base64 })).code).toBe('MOTION_CONSTRAINT');
        expect(kernel.inspect().revision).toBe(1);
    });

    it('fails closed if a hand binding has gone missing since configuration', async () => {
        const broken = rig();
        broken.authoring!.bones[0]!.drawableIds = [];
        const kernel = new EditorWorkspace('demo', broken);
        const result = await rpc(kernel)('workspace.execute', { revision: 0, commands: [put('new', 0)] });
        expect(result.code).toBe('MOTION_CONSTRAINT');
        expect(result.message).toMatch(/hand.*绑定/);
        expect(kernel.history()).toHaveLength(1);
    });

    it('keeps manual changes local and rejects replacing rules via history or import', () => {
        const kernel = new EditorWorkspace('demo', rig()), remote = kernel.forMcp();
        const disabled = { ...rules, enabled: false };
        expect(() => remote.setMotionConstraints(disabled)).toThrow();
        expect(() => kernel.setMotionConstraints({ ...rules, face: 'missing' })).toThrow();
        const off = kernel.setMotionConstraints(disabled);
        expect(remote.executeInput(off.revision, [put('free', 180)]).revision).toBe(2);
        const on = kernel.setMotionConstraints(rules);
        expect(() => remote.undo(on.revision)).toThrow(MotionConstraintError);
        expect(() => remote.restore(on.revision, off.head)).toThrow(MotionConstraintError);
        expect(() => remote.replace(on.revision, 'demo', { past: [], present: off.document, future: [] }))
            .toThrow(MotionConstraintError);
        expect(kernel.inspect().revision).toBe(on.revision);
        expect(kernel.executeInput(on.revision, [put('manual', 180)]).revision).toBe(on.revision + 1);
    });
});
