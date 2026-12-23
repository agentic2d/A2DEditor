import { validateDocument, type EditorDocument } from '../../model/src/document';
import { objectChannelOverrides } from '../../model/src/object-channel-overrides';
import { gridCorners } from '../../eval/src/grid';
import { evaluateDocument } from '../../eval/src/document';
export interface VertexTarget {
    readonly vertex: number;
    readonly target: readonly [
        number,
        number
    ];
}
export interface MeshVertexTarget extends VertexTarget {
    readonly meshId: string;
}
function validateTargets(vertices: readonly VertexTarget[]): void {
    if (!Array.isArray(vertices) || !vertices.length || vertices.length > 256)
        throw new RangeError('Select 1 to 256 vertices');
    for (let i = 0; i < vertices.length; i++) {
        const v = vertices[i];
        if (!Object.hasOwn(vertices, i) ||
            v === null ||
            typeof v !== 'object' ||
            !Number.isInteger(v.vertex) ||
            v.vertex < 0 ||
            !Array.isArray(v.target) ||
            v.target.length !== 2 ||
            !Object.hasOwn(v.target, 0) ||
            !Object.hasOwn(v.target, 1) ||
            !Number.isFinite(v.target[0]) ||
            !Number.isFinite(v.target[1]))
            throw new RangeError('Invalid vertex/target');
    }
}
export function moveManyVertices(doc: EditorDocument, parameters: Readonly<Record<string, number>>, meshId: string, vertices: readonly VertexTarget[], inverseMode: 'drag' | 'uncapped' = 'drag'): EditorDocument {
    validateTargets(vertices);
    return moveVerticesAcrossMeshes(doc, parameters, vertices.map(({ vertex, target }) => ({ meshId, vertex, target })), inverseMode);
}
export function moveVerticesAcrossMeshes(doc: EditorDocument, parameters: Readonly<Record<string, number>>, vertices: readonly MeshVertexTarget[], inverseMode: 'drag' | 'uncapped' = 'drag'): EditorDocument {
    validateDocument(doc);
    if (!['drag', 'uncapped'].includes(inverseMode))
        throw new RangeError('Invalid inverse mode');
    validateTargets(vertices);
    const parent = new Map<string, string>();
    const key = (mesh: string, vertex: number) => JSON.stringify([mesh, vertex]);
    const root = (id: string): string => {
        let current = id;
        while (parent.has(current) && parent.get(current) !== current)
            current = parent.get(current)!;
        parent.set(current, current);
        let child = id;
        while (child !== current) {
            const next = parent.get(child);
            parent.set(child, current);
            if (next === undefined)
                break;
            child = next;
        }
        return current;
    };
    for (const glue of doc.authoring?.glues ?? []) {
        for (const pair of glue.pairs) {
            const a = root(key(glue.meshA, pair.a));
            const b = root(key(glue.meshB, pair.b));
            if (a !== b)
                parent.set(a, b);
        }
    }
    const blocks = new Map<string, MeshVertexTarget[]>();
    const seen = new Set<string>();
    for (const target of vertices) {
        const id = key(target.meshId, target.vertex);
        if (seen.has(id))
            throw new RangeError('Invalid or duplicate mesh vertex target');
        seen.add(id);
        const component = root(id);
        const block = blocks.get(component) ?? [];
        block.push(target);
        blocks.set(component, block);
        if (block.length > 16)
            throw new RangeError('Joint inverse coupled block budget exceeded (16 vertices)');
    }
    let result = doc;
    const groups = new Map<number, MeshVertexTarget[]>();
    for (const block of blocks.values()) {
        const group = groups.get(block.length) ?? [];
        group.push(...block);
        groups.set(block.length, group);
    }
    for (const [size, group] of groups)
        result = solveVertexBlocks(result, parameters, group, size * 2);
    const evaluated = new Map(evaluateDocument(result, parameters).map((m) => [m.id, m.positions]));
    for (const v of vertices) {
        const p = evaluated.get(v.meshId)!;
        if (Math.hypot(p[2 * v.vertex]! - v.target[0], p[2 * v.vertex + 1]! - v.target[1]) > 1e-3)
            throw new RangeError('Joint inverse final forward verification failed');
    }
    return result;
}
function solveVertexBlocks(doc: EditorDocument, parameters: Readonly<Record<string, number>>, vertices: readonly MeshVertexTarget[], width: number): EditorDocument {
    validateTargets(vertices);
    if (parameters === null ||
        typeof parameters !== 'object' ||
        Array.isArray(parameters) ||
        !Object.values(parameters).every(Number.isFinite))
        throw new RangeError('Invalid pose');
    const values: Record<string, number> = {};
    for (const p of doc.parameters) {
        const value = parameters[p.id] ?? p.defaultValue;
        if (!Number.isFinite(value))
            throw new RangeError('Invalid pose');
        Object.defineProperty(values, p.id, {
            value: Math.min(p.max, Math.max(p.min, value)),
            enumerable: true,
        });
    }
    const involved = new Map<string, {
        mesh: EditorDocument['meshes'][number];
        index: number;
        seen: Set<number>;
    }>();
    for (const { meshId, vertex } of vertices) {
        if (typeof meshId !== 'string')
            throw new RangeError('Invalid mesh ID');
        let entry = involved.get(meshId);
        if (!entry) {
            const mesh = doc.meshes.find((m) => m.id === meshId);
            if (!mesh)
                throw new RangeError('Missing mesh');
            const pending = objectChannelOverrides(doc, { kind: 'mesh', id: meshId })?.positions;
            const corners = gridCorners(mesh.grid, values);
            if (!pending && (!corners || corners.length !== 1 || corners[0]!.weight !== 1))
                throw new RangeError('Select an exact keyform before editing');
            entry = { mesh, index: pending ? -1 : corners![0]!.linearIndex, seen: new Set<number>() };
            involved.set(meshId, entry);
        }
        if (vertex >= entry.mesh.forms[0]!.length / 2)
            throw new RangeError('Invalid vertex/target');
        if (entry.seen.has(vertex))
            throw new RangeError('Duplicate vertex');
        entry.seen.add(vertex);
    }
    const coords = vertices.flatMap(({ meshId, vertex }) => [
        { meshId, coordinate: 2 * vertex },
        { meshId, coordinate: 2 * vertex + 1 },
    ]);
    const target = vertices.flatMap((v) => [...v.target]);
    const build = (x: readonly number[]): EditorDocument => {
        const formsByMesh = new Map([...involved].map(([id, { mesh, index }]) => [
            id,
            (index < 0
                ? objectChannelOverrides(doc, { kind: 'mesh', id })!.positions!
                : mesh.forms[index]!).slice(),
        ]));
        coords.forEach(({ meshId, coordinate }, i) => {
            formsByMesh.get(meshId)![coordinate] = x[i]!;
        });
        return {
            ...doc,
            ...(doc.authoring
                ? {
                    authoring: {
                        ...doc.authoring,
                        objectChannelOverrides: doc.authoring.objectChannelOverrides?.map((override) => {
                            const entry = override.target.kind === 'mesh' ? involved.get(override.target.id) : undefined;
                            if (!entry || entry.index >= 0)
                                return override;
                            return {
                                ...override,
                                channels: {
                                    ...override.channels,
                                    positions: Array.from(formsByMesh.get(override.target.id)!),
                                },
                            };
                        }),
                    },
                }
                : {}),
            meshes: doc.meshes.map((mesh) => {
                const entry = involved.get(mesh.id);
                if (!entry || entry.index < 0)
                    return mesh;
                const forms = mesh.forms.slice();
                forms[entry.index] = new Float32Array(formsByMesh.get(mesh.id)!);
                return { ...mesh, forms };
            }),
        };
    };
    const forward = (x: readonly number[]) => {
        const evaluated = new Map(evaluateDocument(build(x), values).map((m) => [m.id, m.positions]));
        const result = coords.map(({ meshId, coordinate }) => {
            const positions = evaluated.get(meshId);
            if (!positions)
                throw new RangeError('Missing evaluated mesh');
            return positions[coordinate]!;
        });
        if (!result.every(Number.isFinite))
            throw new RangeError('Unreachable nonfinite target');
        return result;
    };
    const x = coords.map(({ meshId, coordinate }) => {
        const { mesh, index } = involved.get(meshId)!;
        return (index < 0
            ? objectChannelOverrides(doc, { kind: 'mesh', id: meshId })!.positions!
            : mesh.forms[index]!)[coordinate]!;
    });
    const offsets = Array.from({ length: x.length / width }, (_, i) => i * width);
    const norm = (y: readonly number[], start: number) => {
        let max = 0;
        for (let i = start; i < start + width; i++)
            max = Math.max(max, Math.abs(target[i]! - y[i]!));
        return max;
    };
    const y = forward(x);
    for (let iteration = 0; iteration < 24; iteration++) {
        const jacobian = x.map(() => Array<number>(width));
        for (let j = 0; j < width; j++) {
            const plus = x.slice(), minus = x.slice();
            const steps = offsets.map((start) => {
                const h = 1e-3 * Math.max(1, Math.abs(x[start + j]!));
                plus[start + j]! += h;
                minus[start + j]! -= h;
                return h;
            });
            const a = forward(plus), b = forward(minus);
            offsets.forEach((start, k) => {
                for (let i = start; i < start + width; i++)
                    jacobian[i]![j] = (a[i]! - b[i]!) / (2 * steps[k]!);
            });
        }
        const pending = new Map<number, number[]>();
        for (const start of offsets) {
            const residual = target.slice(start, start + width).map((v, i) => v - y[start + i]!);
            const step = solve(jacobian.slice(start, start + width), residual);
            if (norm(y, start) > 2e-5)
                pending.set(start, step);
        }
        if (!pending.size) {
            const result = build(x);
            validateDocument(result);
            return result;
        }
        for (let scale = 1; pending.size && scale >= 1 / 1024; scale /= 2) {
            const trial = x.slice();
            for (const [start, step] of pending)
                step.forEach((v, i) => (trial[start + i]! += scale * v));
            const actual = forward(trial);
            for (const start of pending.keys()) {
                if (norm(actual, start) >= norm(y, start))
                    continue;
                for (let i = start; i < start + width; i++) {
                    x[i] = trial[i]!;
                    y[i] = actual[i]!;
                }
                pending.delete(start);
            }
        }
        if (pending.size)
            throw new RangeError('Unreachable vertex targets (no descent)');
    }
    throw new RangeError('Unreachable vertex targets (iteration budget)');
}
function solve(a: number[][], b: number[]): number[] {
    const n = b.length;
    const scale = Math.max(...a.flat().map(Math.abs));
    const rows = a.map((row, i) => [...row, b[i]!]);
    for (let j = 0; j < n; j++) {
        let pivot = j;
        for (let i = j + 1; i < n; i++)
            if (Math.abs(rows[i]![j]!) > Math.abs(rows[pivot]![j]!))
                pivot = i;
        if (!Number.isFinite(scale) || Math.abs(rows[pivot]![j]!) <= Math.max(1e-7, scale * 1e-4))
            throw new RangeError('Singular or ill-conditioned vertex response');
        [rows[j], rows[pivot]] = [rows[pivot]!, rows[j]!];
        for (let i = j + 1; i < n; i++) {
            const factor = rows[i]![j]! / rows[j]![j]!;
            for (let k = j; k <= n; k++)
                rows[i]![k]! -= factor * rows[j]![k]!;
        }
    }
    const x = Array<number>(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
        let value = rows[i]![n]!;
        for (let j = i + 1; j < n; j++)
            value -= rows[i]![j]! * x[j]!;
        x[i] = value / rows[i]![i]!;
    }
    if (!x.every(Number.isFinite))
        throw new RangeError('Unreachable vertex targets');
    return x;
}
