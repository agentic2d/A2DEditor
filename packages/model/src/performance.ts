import { createGrid } from './grid';
export function createPerformanceFixture(cols: number, rows: number) {
    if (!Number.isInteger(cols) ||
        !Number.isInteger(rows) ||
        cols < 1 ||
        rows < 1 ||
        (cols + 1) * (rows + 1) > 65535)
        throw new RangeError('Fixture exceeds Uint16 budget');
    const base = new Float32Array((cols + 1) * (rows + 1) * 2);
    let p = 0;
    for (let y = 0; y <= rows; y++)
        for (let x = 0; x <= cols; x++) {
            base[p++] = (x / cols) * 1.6 - 0.8;
            base[p++] = (y / rows) * 1.6 - 0.8;
        }
    const indices = new Uint16Array(cols * rows * 6);
    p = 0;
    for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
            const a = y * (cols + 1) + x;
            for (const v of [a, a + 1, a + cols + 2, a, a + cols + 2, a + cols + 1])
                indices[p++] = v;
        }
    const forms: Float32Array[] = [];
    for (const y of [-1, 0, 1])
        for (const x of [-1, 0, 1])
            forms.push(base.map((v, i) => v + (i % 2 === 0 ? x : y) * 0.1));
    return {
        grid: createGrid([
            { parameterId: 'x', keys: [-1, 0, 1] },
            { parameterId: 'y', keys: [-1, 0, 1] },
        ]),
        forms,
        indices,
        vertexCount: base.length / 2,
    };
}
