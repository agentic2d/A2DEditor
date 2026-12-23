import type { EvaluatedMesh } from '../../../packages/eval/src/document';
export function trianglePath(mesh: EvaluatedMesh) {
    const vertices: string[] = [];
    function vertex(i: number) {
        return (vertices[i] ??=
            `${(1 + mesh.positions[2 * i]!) * 256},${(1 - mesh.positions[2 * i + 1]!) * 256}`);
    }
    let d = '';
    const indices = mesh.indices;
    for (let i = 0; i < indices.length; i += 3) {
        d +=
            'M' +
                vertex(indices[i]!) +
                'L' +
                vertex(indices[i + 1]!) +
                'L' +
                vertex(indices[i + 2]!) +
                'Z';
    }
    return d;
}
