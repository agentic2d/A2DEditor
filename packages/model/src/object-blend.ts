import type { EditorDocument } from './document';
import type { CascadeBlendShape } from './cascade-blend';
import type { RGB } from './appearance';
export type ObjectBlendTarget = {
    kind: 'mesh' | 'part' | 'glue';
    id: string;
};
export interface ObjectBlendForm {
    positions?: readonly number[];
    opacity?: number;
    drawOrder?: number;
    multiply?: RGB;
    screen?: RGB;
    intensity?: number;
}
export interface ObjectBlendBinding {
    parameterId: string;
    keys: readonly number[];
    neutralIndex: number;
    forms: readonly (ObjectBlendForm | null)[];
    limits?: CascadeBlendShape['limits'];
}
export interface ObjectBlendShape {
    id: string;
    target: ObjectBlendTarget;
    binding: ObjectBlendBinding;
}
export function validateObjectBlendShapes(doc: EditorDocument): void {
    const shapes = doc.authoring?.objectBlendShapes;
    if (shapes === undefined)
        return;
    const fail = (): never => {
        throw new RangeError('Invalid object blend shape');
    };
    const exact = (v: unknown, required: string[], optional: string[] = []) => {
        if (!v ||
            typeof v !== 'object' ||
            Array.isArray(v) ||
            required.some((k) => !(k in v)) ||
            Object.keys(v).some((k) => ![...required, ...optional].includes(k)))
            fail();
    };
    const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    const unit = (v: unknown) => finite(v) && v >= 0 && v <= 1;
    const parameter = (id: string) => doc.parameters.find((p) => p.id === id) ?? fail();
    if (!Array.isArray(shapes) || shapes.length > 1024)
        fail();
    const ids = new Set<string>();
    let budget = 0;
    for (const shape of shapes) {
        exact(shape, ['id', 'target', 'binding']);
        if (typeof shape.id !== 'string' ||
            !shape.id.length ||
            shape.id.length > 256 ||
            ids.has(shape.id))
            fail();
        ids.add(shape.id);
        exact(shape.target, ['kind', 'id']);
        const { kind, id } = shape.target;
        if (typeof id !== 'string')
            fail();
        const mesh = doc.meshes.find((m) => m.id === id);
        if (!(kind === 'mesh'
            ? mesh
            : kind === 'part'
                ? doc.authoring?.parts?.find((p) => p.id === id)
                : kind === 'glue'
                    ? doc.authoring?.glues?.find((g) => g.id === id)
                    : false))
            fail();
        const b = shape.binding;
        exact(b, ['parameterId', 'keys', 'neutralIndex', 'forms'], ['limits']);
        const p = parameter(b.parameterId);
        if (!Array.isArray(b.keys) ||
            b.keys.length < 2 ||
            b.keys.length > 64 ||
            b.keys.some((k: number, i: number) => !finite(k) || k < p.min || k > p.max || (i > 0 && k <= b.keys[i - 1]!)) ||
            !Number.isInteger(b.neutralIndex) ||
            b.neutralIndex < 0 ||
            b.neutralIndex >= b.keys.length ||
            !Array.isArray(b.forms) ||
            b.forms.length !== b.keys.length ||
            b.forms[b.neutralIndex] !== null)
            fail();
        for (const f of b.forms) {
            if (f === null)
                continue;
            exact(f, [], kind === 'mesh'
                ? ['positions', 'opacity', 'drawOrder', 'multiply', 'screen']
                : kind === 'part'
                    ? ['opacity', 'drawOrder', 'multiply', 'screen']
                    : ['intensity']);
            if (!Object.keys(f).length)
                fail();
            for (const channel of ['opacity', 'intensity'] as const)
                if (f[channel] !== undefined && !unit(f[channel]))
                    fail();
            if (f.drawOrder !== undefined && (!finite(f.drawOrder) || Math.abs(f.drawOrder) > 1e6))
                fail();
            for (const c of ['multiply', 'screen'] as const)
                if (f[c] !== undefined &&
                    (!Array.isArray(f[c]) || f[c]!.length !== 3 || !f[c]!.every(unit)))
                    fail();
            if (f.positions !== undefined &&
                (!Array.isArray(f.positions) ||
                    f.positions.length !== mesh!.forms[0]!.length ||
                    !f.positions.every(finite)))
                fail();
            budget += (f.positions?.length ?? 0) + 9;
            if (budget > 1000000)
                fail();
        }
        if (b.limits !== undefined) {
            if (!Array.isArray(b.limits) || b.limits.length > 64)
                fail();
            const seen = new Set<string>();
            for (const l of b.limits) {
                exact(l, ['parameterId', 'points']);
                const lp = parameter(l.parameterId);
                if (seen.has(l.parameterId))
                    fail();
                seen.add(l.parameterId);
                if (!Array.isArray(l.points) || !l.points.length || l.points.length > 64)
                    fail();
                l.points.forEach((point: {
                    value: number;
                    weight: number;
                }, i: number) => {
                    exact(point, ['value', 'weight']);
                    if (!finite(point.value) ||
                        point.value < lp.min ||
                        point.value > lp.max ||
                        !unit(point.weight) ||
                        (i > 0 && point.value <= l.points[i - 1]!.value))
                        fail();
                });
            }
        }
    }
}
