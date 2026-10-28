import type { EditorDocument, EditableMesh } from '../../model/src/document';
import { resolveCascadePose } from '../../model/src/cascade-pose';
import { createGrid } from '../../model/src/grid';
import type { GeometrySafetyViolation } from './geometry-safety';
type Check = (before: EditorDocument, after: EditorDocument, strict: boolean, references: Map<string, Float32Array>, samplers?: Map<string, (coordinate: Record<string, number>, previous: boolean) => Float32Array | null>, force?: boolean) => GeometrySafetyViolation[];
export function safetyLattice(rows: number, columns: number) {
    const reference = new Float32Array((rows + 1) * (columns + 1) * 2);
    const triangles: number[] = [];
    for (let row = 0; row <= rows; row++)
        for (let col = 0; col <= columns; col++) {
            const i = row * (columns + 1) + col;
            reference[i * 2] = col / columns;
            reference[i * 2 + 1] = row / rows;
            if (row < rows && col < columns) {
                const b = i + 1, c = i + columns + 1, d = c + 1;
                triangles.push(i, b, d, i, d, c);
            }
        }
    return { reference, triangles: new Uint16Array(triangles) };
}
export function nativeGeometrySafety(before: EditorDocument, after: EditorDocument, strict: boolean, check: Check): GeometrySafetyViolation[] {
    const references = new Map<string, Float32Array>();
    const project = (doc: EditorDocument): EditorDocument => {
        const meshes: EditableMesh[] = [];
        for (const node of doc.authoring?.nativeCascade?.deformers ?? []) {
            if (!changed.has(node.id))
                continue;
            const axes = new Map<string, Set<number>>();
            const add = (id: string, values: readonly number[]) => {
                const set = axes.get(id) ?? new Set<number>();
                values.forEach((v) => set.add(v));
                axes.set(id, set);
            };
            node.grid.axes.forEach((a) => add(a.parameterId, a.keys));
            for (const blend of node.blendShapes ?? []) {
                add(blend.parameterId, blend.keys);
                blend.limits?.forEach((l) => add(l.parameterId, l.points.map((p) => p.value)));
            }
            const rawAxes = [...axes].map(([parameterId, keys]) => ({
                parameterId,
                keys: [...keys].sort((a, b) => a - b),
            }));
            if (rawAxes.reduce((count, a) => count * a.keys.length, 1) > 4096) {
                meshes.push({
                    id: `${node.type}:${node.id}`,
                    parentId: null,
                    grid: { axes: [], cellCount: 4097 },
                    forms: [new Float32Array(4)],
                    indices: new Uint16Array(),
                });
                continue;
            }
            const grid = createGrid(rawAxes);
            const forms = [
                new Float32Array(node.type === 'warp' ? node.grid.cells[0]!.form.controlPoints! : [0, 0, 0, 1]),
            ];
            const id = `${node.type}:${node.id}`;
            const lattice = node.type === 'warp' ? safetyLattice(node.rows!, node.columns!) : null;
            if (lattice)
                references.set(id, lattice.reference);
            meshes.push({
                id,
                parentId: node.parentId,
                grid,
                forms,
                indices: lattice?.triangles ?? new Uint16Array(),
            });
        }
        return { schemaVersion: 1, parameters: doc.parameters, rotations: [], meshes };
    };
    const oldNodes = new Map((before.authoring?.nativeCascade?.deformers ?? []).map((n) => [n.id, n]));
    const nextNodes = after.authoring?.nativeCascade?.deformers ?? [];
    const parametersChanged = JSON.stringify(before.parameters) !== JSON.stringify(after.parameters);
    const changed = new Set(nextNodes
        .filter((n) => parametersChanged || JSON.stringify(n) !== JSON.stringify(oldNodes.get(n.id)))
        .map((n) => n.id));
    let expanded = true;
    while (expanded) {
        expanded = false;
        for (const n of nextNodes)
            if (n.parentId && changed.has(n.parentId) && !changed.has(n.id)) {
                changed.add(n.id);
                expanded = true;
            }
    }
    const previous = project(before), candidate = project(after);
    candidate.meshes = candidate.meshes.filter((m) => changed.has(m.id.slice(m.id.indexOf(':') + 1)));
    const samplers = new Map(candidate.meshes.map((mesh) => [
        mesh.id,
        (coordinate: Record<string, number>, previous: boolean) => {
            const doc = previous ? before : after;
            const node = doc.authoring?.nativeCascade?.deformers.find((n) => `${n.type}:${n.id}` === mesh.id);
            if (!node)
                return null;
            const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
            let form;
            try {
                form = resolveCascadePose(node, { ...defaults, ...coordinate }, defaults).grid.cells[0]!
                    .form;
            }
            catch (error) {
                if (error instanceof RangeError)
                    return null;
                throw error;
            }
            return Float32Array.from(node.type === 'warp'
                ? form.controlPoints!
                : [
                    form.origin?.[0] ?? 0,
                    form.origin?.[1] ?? 0,
                    form.angleDegrees ?? 0,
                    form.scale ?? 1,
                ]);
        },
    ]));
    const violations = check(previous, candidate, strict, references, samplers).map((v) => ({
        ...v,
        target: v.target.slice('mesh:'.length),
    }));
    const binding = new Map((after.authoring?.nativeCascade?.bindings ?? []).map((b) => [b.meshId, b.parentId]));
    const descendants = after.meshes.filter((m) => changed.has(binding.get(m.id) ?? ''));
    if (descendants.length) {
        violations.push(...check(before, { ...after, meshes: descendants }, strict, new Map(), undefined, true));
    }
    return violations;
}
