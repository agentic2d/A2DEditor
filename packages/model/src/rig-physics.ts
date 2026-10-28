import type { EditorDocument } from './document';
export interface PhysicsLink {
    parameter: string;
    weight: number;
    type: 'x' | 'angle';
    reflect: boolean;
}
export interface PhysicsOutput extends PhysicsLink {
    vertex: number;
    scale: number;
}
export interface RigPhysicsGroup {
    id: string;
    name: string;
    inputs: readonly PhysicsLink[];
    outputs: readonly PhysicsOutput[];
    segments: readonly {
        length: number;
        mobility: number;
        delay: number;
        acceleration: number;
    }[];
    normalization: {
        positionMin: number;
        positionDefault: number;
        positionMax: number;
        angleMin: number;
        angleDefault: number;
        angleMax: number;
    };
}
export interface RigPhysics {
    version: 1;
    fps: number | null;
    groups: readonly RigPhysicsGroup[];
}
export function validateRigPhysics(doc: EditorDocument): void {
    const physics = doc.rigPhysics;
    if (physics === undefined)
        return;
    const keys = (o: object, allowed: string[]) => {
        if (!o ||
            typeof o !== 'object' ||
            Array.isArray(o) ||
            Object.keys(o).some((k) => !allowed.includes(k)))
            throw new RangeError('Invalid physics fields');
    };
    const finite = (n: unknown) => {
        if (typeof n !== 'number' ||
            !Number.isFinite(n) ||
            !Number.isFinite(Math.fround(n)) ||
            Math.abs(n) > 1000000)
            throw new RangeError('Invalid physics number');
    };
    keys(physics, ['version', 'fps', 'groups']);
    if (physics.version !== 1 ||
        (physics.fps !== null &&
            (!Number.isFinite(physics.fps) || physics.fps < 1 || physics.fps > 240)) ||
        !Array.isArray(physics.groups) ||
        physics.groups.length > 128)
        throw new RangeError('Invalid physics version/fps/group budget');
    const ids = new Set<string>();
    const parameters = new Set(doc.parameters.map((p) => p.id));
    for (const g of physics.groups) {
        keys(g, ['id', 'name', 'inputs', 'outputs', 'segments', 'normalization']);
        if (typeof g.id !== 'string' ||
            !g.id.trim() ||
            g.id.length > 256 ||
            ids.has(g.id) ||
            typeof g.name !== 'string' ||
            !g.name.trim() ||
            g.name.length > 256)
            throw new RangeError('Invalid physics identity');
        ids.add(g.id);
        if (!Array.isArray(g.segments) || g.segments.length < 1 || g.segments.length > 64)
            throw new RangeError('Physics segment budget');
        for (const s of g.segments) {
            keys(s, ['length', 'mobility', 'delay', 'acceleration']);
            Object.values(s).forEach(finite);
            if (!(s.length > 0) ||
                !(s.delay > 0) ||
                s.mobility < 0 ||
                s.mobility > 1 ||
                s.acceleration < 0)
                throw new RangeError('Invalid physics segment');
            if (Object.keys(s).length !== 4)
                throw new RangeError('Missing physics segment fields');
        }
        const n = g.normalization;
        keys(n, [
            'positionMin',
            'positionDefault',
            'positionMax',
            'angleMin',
            'angleDefault',
            'angleMax',
        ]);
        Object.values(n).forEach(finite);
        if (Object.keys(n).length !== 6 ||
            !(n.positionMin < n.positionMax) ||
            n.positionDefault < n.positionMin ||
            n.positionDefault > n.positionMax ||
            !(n.angleMin < n.angleMax) ||
            n.angleDefault < n.angleMin ||
            n.angleDefault > n.angleMax)
            throw new RangeError('Invalid physics normalization');
        for (const [links, output] of [
            [g.inputs, false],
            [g.outputs, true],
        ] as const) {
            if (!Array.isArray(links) || links.length > 64)
                throw new RangeError('Physics link budget');
            const used = new Set<string>();
            for (const l of links) {
                keys(l, output
                    ? ['parameter', 'weight', 'type', 'reflect', 'vertex', 'scale']
                    : ['parameter', 'weight', 'type', 'reflect']);
                if (!parameters.has(l.parameter) ||
                    used.has(l.parameter) ||
                    !Number.isFinite(l.weight) ||
                    l.weight < 0 ||
                    l.weight > 100 ||
                    !['x', 'angle'].includes(l.type) ||
                    typeof l.reflect !== 'boolean')
                    throw new RangeError('Invalid physics link');
                used.add(l.parameter);
                if (output) {
                    const o = l as PhysicsOutput;
                    if (!Number.isInteger(o.vertex) ||
                        o.vertex < 1 ||
                        o.vertex > g.segments.length ||
                        !Number.isFinite(o.scale))
                        throw new RangeError('Invalid physics output');
                }
            }
        }
    }
}
