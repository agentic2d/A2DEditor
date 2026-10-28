import { compiledActiveBlendKeys, compiledLimitMultiplier } from './compiled-cascade-blend';
import type { CascadeForm, NativeCascade } from './native-cascade';
import { createGrid } from './grid';
import { samplePositions } from '../../eval/src/grid';
export interface CascadeBlendShape {
    id: string;
    parameterId: string;
    keys: readonly number[];
    neutralIndex: number;
    forms: readonly (CascadeForm | null)[];
    limits?: readonly {
        parameterId: string;
        points: readonly {
            value: number;
            weight: number;
        }[];
    }[];
}
export function activeCascadeBlendKeys(binding: CascadeBlendShape, value: number, values: Readonly<Record<string, number>>) {
    return compiledActiveBlendKeys(binding, value, compiledLimitMultiplier(binding.limits ?? [], (parameterId) => values[parameterId]!));
}
const scalar = (form: CascadeForm, key: 'opacity' | 'angleDegrees' | 'scale') => form[key] ?? (key === 'angleDegrees' ? 0 : 1);
const vector = (form: CascadeForm, key: 'origin' | 'controlPoints' | 'multiplyColor' | 'screenColor', length: number) => form[key] ?? Array(length).fill(key === 'multiplyColor' ? 1 : 0);
export function blendCascadeForm(node: NativeCascade['deformers'][number], base: CascadeForm, values: Readonly<Record<string, number>>, defaults: Readonly<Record<string, number>>): CascadeForm {
    if (!node.blendShapes?.length)
        return base;
    const grid = createGrid(node.grid.axes), forms = node.grid.cells;
    const ordered: CascadeForm[] = Array(grid.cellCount);
    for (const c of forms) {
        let index = 0, stride = 1;
        for (let i = 0; i < c.coordinate.length; i++) {
            index += c.coordinate[i]! * stride;
            stride *= grid.axes[i]!.keys.length;
        }
        ordered[index] = c.form;
    }
    const refScalar = (key: 'opacity' | 'angleDegrees' | 'scale') => samplePositions(grid, ordered.map((f) => Float32Array.of(scalar(f, key), 0)), defaults)![0]!;
    const refVector = (key: 'origin' | 'controlPoints' | 'multiplyColor' | 'screenColor', length: number) => samplePositions(grid, ordered.map((f) => Float32Array.from(vector(f, key, length))), defaults)!;
    const output: CascadeForm = { ...base };
    for (const binding of node.blendShapes) {
        for (const active of activeCascadeBlendKeys(binding, values[binding.parameterId]!, values)) {
            const morph = binding.forms[active.index];
            if (!morph)
                continue;
            for (const key of ['opacity', 'angleDegrees', 'scale'] as const) {
                if (node.type === 'warp' && key !== 'opacity')
                    continue;
                const delta = (scalar(morph, key) - refScalar(key)) * active.weight;
                output[key] = (output[key] ?? scalar(base, key)) + delta;
            }
            for (const [key, length] of [
                ['origin', 2],
                ['controlPoints', node.type === 'warp' ? 2 * (node.rows! + 1) * (node.columns! + 1) : 0],
                ['multiplyColor', 4],
                ['screenColor', 4],
            ] as const) {
                if ((node.type === 'warp' && key === 'origin') ||
                    (node.type === 'rotation' && key === 'controlPoints'))
                    continue;
                const reference = refVector(key, length), absolute = vector(morph, key, length), current = vector(output, key, length);
                output[key] = Array.from({ length }, (_, i) => key.endsWith('Color') && i === 3
                    ? current[i]!
                    : current[i]! + (absolute[i]! - reference[i]!) * active.weight);
            }
        }
    }
    output.opacity = Math.max(0, Math.min(1, output.opacity ?? 1));
    for (const key of ['multiplyColor', 'screenColor'] as const)
        if (output[key])
            output[key] = output[key]!.map((v) => Math.max(0, Math.min(1, v)));
    return output;
}
