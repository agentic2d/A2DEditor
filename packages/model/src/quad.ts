import { createGrid } from './grid';
export function createQuadFixture() {
    const grid = createGrid([
        { parameterId: 'x', keys: [-1, 0, 1] },
        { parameterId: 'y', keys: [-1, 0, 1] },
    ]);
    const rest = [-0.35, -0.35, 0.35, -0.35, 0.35, 0.35, -0.35, 0.35];
    const forms: Float32Array[] = [];
    for (const y of [-1, 0, 1])
        for (const x of [-1, 0, 1]) {
            forms.push(Float32Array.from(rest.map((v, i) => v + (i % 2 === 0 ? x * 0.4 : y * 0.4))));
        }
    return { grid, forms, indices: new Uint16Array([0, 1, 2, 0, 2, 3]) };
}
