import type { EditorDocument } from './document';
export interface HairPhysics {
    id: string;
    output: string;
    inputs: {
        parameterId: string;
        weight: number;
        type: 'X' | 'Angle';
        reflect: boolean;
    }[];
    normalization: {
        position: number[];
        angle: number[];
    };
    vertices: {
        x: number;
        y: number;
        mobility: number;
        delay: number;
        acceleration: number;
        radius: number;
    }[];
    vertexIndex: number;
    scale: number;
    weight: number;
    reflect: boolean;
    angleScale: number;
}
export function validateHairPhysics(doc: EditorDocument) {
    const rules = doc.authoring?.hairPhysics;
    if (rules === undefined)
        return;
    if (!Array.isArray(rules) || rules.length > 32)
        throw new RangeError('Hair physics budget');
    const ids = new Set<string>();
    for (const r of rules) {
        if (!r ||
            typeof r.id !== 'string' ||
            !r.id ||
            ids.has(r.id) ||
            !doc.parameters.some((p) => p.id === r.output) ||
            !Array.isArray(r.inputs) ||
            r.inputs.length !== 4 ||
            r.inputs.some((i: HairPhysics['inputs'][number]) => !doc.parameters.some((p) => p.id === i.parameterId) ||
                !Number.isFinite(i.weight) ||
                i.weight < 0 ||
                i.weight > 100 ||
                !['X', 'Angle'].includes(i.type) ||
                typeof i.reflect !== 'boolean') ||
            !r.normalization ||
            [r.normalization.position, r.normalization.angle].some((v) => !Array.isArray(v) ||
                v.length !== 3 ||
                !v.every(Number.isFinite) ||
                !(v[0]! < v[1]! && v[1]! < v[2]!)) ||
            !Array.isArray(r.vertices) ||
            r.vertices.length !== 2 ||
            r.vertices.some((v: HairPhysics['vertices'][number]) => ![v.x, v.y, v.mobility, v.delay, v.acceleration, v.radius].every(Number.isFinite) ||
                v.mobility < 0 ||
                v.mobility > 1 ||
                v.radius < 0 ||
                v.delay < 0) ||
            r.vertexIndex !== 1 ||
            ![r.scale, r.weight, r.angleScale].every(Number.isFinite) ||
            typeof r.reflect !== 'boolean')
            throw new RangeError('Invalid hair physics');
        ids.add(r.id);
    }
}
