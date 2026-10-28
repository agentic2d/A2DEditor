import { hairPhysicsGrid } from '../../../core/src/rig/hair-grid';
import type { EditorDocument, Parameter } from '../../../model/src/document';
import type { SourceLayer } from '../../../model/src/authoring';
import type { Warp } from '../../../model/src/deformation';
export function generateHairPhysics(d: EditorDocument, layers: readonly SourceLayer[], parameters: Parameter[]): Pick<NonNullable<EditorDocument['authoring']>, 'warps' | 'hairPhysics'> {
    const warps: Warp[] = [...(d.authoring?.warps ?? [])];
    const hairPhysics = [...(d.authoring?.hairPhysics ?? [])];
    for (const front of [true, false]) {
        const selected = layers.filter((l) => front
            ? l.classificationOverride?.role === 'FRONT_HAIR'
            : l.classificationOverride?.role === 'BACK_HAIR');
        if (!selected.length)
            continue;
        const parameterId = front ? 'ParamHairFront' : 'ParamHairBack';
        const id = front ? 'generated-hair-front-physics' : 'generated-hair-back-physics';
        if (warps.some((w) => w.id === id) || hairPhysics.some((p) => p.id === id))
            throw new RangeError('Generated hair physics ID collision');
        for (const p of [
            { id: parameterId, min: -1, max: 1, defaultValue: 0 },
            { id: 'ParamAngleX', min: -30, max: 30, defaultValue: 0 },
            { id: 'ParamAngleZ', min: -30, max: 30, defaultValue: 0 },
            { id: 'ParamBodyAngleX', min: -10, max: 10, defaultValue: 0 },
            { id: 'ParamBodyAngleZ', min: -10, max: 10, defaultValue: 0 },
        ]) {
            const existing = parameters.find((v) => v.id === p.id) ?? d.parameters.find((v) => v.id === p.id);
            if (existing &&
                (existing.min !== p.min || existing.max !== p.max || existing.defaultValue !== 0))
                throw new RangeError(`Incompatible hair parameter ${p.id}`);
            if (!existing)
                parameters.push(p);
        }
        const x = Math.min(...selected.map((l) => l.bounds[0]));
        const y = Math.min(...selected.map((l) => l.bounds[1]));
        const width = Math.max(...selected.map((l) => l.bounds[0] + l.bounds[2])) - x;
        const height = Math.max(...selected.map((l) => l.bounds[1] + l.bounds[3])) - y;
        const positions = new Float32Array(Array.from({ length: 50 }, (_, i) => i % 2 ? y + (Math.floor(i / 10) * height) / 4 : x + ((Math.floor(i / 2) % 5) * width) / 4));
        const forms = hairPhysicsGrid(positions, [x, y, width, height], front).map((delta) => Array.from(delta, (v, i) => positions[i]! + v * (i % 2 ? height : width)));
        warps.push({
            id,
            parentId: null,
            meshIds: selected.map((l) => l.meshId!),
            bounds: [x, y, width, height],
            rows: 4,
            cols: 4,
            bilinear: false,
            axes: [{ parameterId, keys: [-1, 0, 1] }],
            forms,
        });
        hairPhysics.push({
            id,
            output: parameterId,
            inputs: [
                { parameterId: 'ParamAngleX', weight: 60, type: 'X', reflect: false },
                { parameterId: 'ParamAngleZ', weight: 60, type: 'Angle', reflect: false },
                { parameterId: 'ParamBodyAngleX', weight: 40, type: 'X', reflect: false },
                { parameterId: 'ParamBodyAngleZ', weight: 40, type: 'Angle', reflect: false },
            ],
            normalization: { position: [-10, 0, 10], angle: front ? [-10, 0, 10] : [-30, 0, 30] },
            vertices: [
                { x: 0, y: 0, mobility: 0, delay: 0, acceleration: 0, radius: 0 },
                {
                    x: 0,
                    y: front ? 7.9 : 15,
                    mobility: front ? 0.77 : 0.95,
                    delay: front ? 1.45 : 0.8,
                    acceleration: front ? 0.8 : 1.5,
                    radius: front ? 7.9 : 15,
                },
            ],
            vertexIndex: 1,
            scale: front ? 1.522 : 2.061,
            weight: 100,
            reflect: false,
            angleScale: front ? 10 : 30,
        });
    }
    return { warps, hairPhysics };
}
