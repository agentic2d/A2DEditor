import { evaluateDocument } from '../../eval/src/document';
import { samplePositions } from '../../eval/src/grid';
import type { EditorDocument } from '../../model/src/document';
import { vertexGroupKinds, type VertexGroup } from '../../model/src/vertex-group';
export interface VertexGroupRule {
    space?: 'first-form-local' | 'default-pose-local' | 'default-pose-canvas';
    meshId: string;
    name: string;
    kind?: VertexGroup['kind'];
    rule: 'fill' | 'outline' | 'gradient' | 'region';
    value?: number;
    from?: readonly [
        number,
        number
    ];
    to?: readonly [
        number,
        number
    ];
    start?: number;
    end?: number;
    rect?: readonly [
        number,
        number,
        number,
        number
    ];
    mode?: 'replace' | 'max' | 'min' | 'add' | 'subtract';
}
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function applyVertexGroupRule(doc: EditorDocument, r: VertexGroupRule): EditorDocument {
    for (const key of ['value', 'start', 'end'] as const)
        if (r[key] !== undefined && (typeof r[key] !== 'number' || !Number.isFinite(r[key])))
            throw new RangeError('Invalid rule number');
    for (const key of ['from', 'to', 'rect'] as const)
        if (r[key] !== undefined &&
            (!Array.isArray(r[key]) || r[key]!.some((v) => typeof v !== 'number' || !Number.isFinite(v))))
            throw new RangeError('Invalid rule vector');
    if (r.space !== undefined &&
        !['first-form-local', 'default-pose-local', 'default-pose-canvas'].includes(r.space))
        throw new RangeError('Unsupported vertex group coordinate space');
    const mesh = doc.meshes.find((m) => m.id === r.meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    if (typeof r.name !== 'string' || !r.name.trim() || r.name.length > 256)
        throw new RangeError('Invalid group name');
    const a = doc.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, old = a.vertexGroups?.find((g) => g.meshId === r.meshId && g.name === r.name);
    const kind = r.kind ?? old?.kind ?? 'pin', mode = r.mode ?? 'replace';
    if (!vertexGroupKinds.includes(kind) ||
        !['replace', 'max', 'min', 'add', 'subtract'].includes(mode))
        throw new RangeError('Invalid group kind/mode');
    const finite = (n: number) => {
        if (!Number.isFinite(n))
            throw new RangeError('Non-finite rule number');
        return n;
    };
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    let positions = r.space === 'default-pose-local' && (r.rule === 'gradient' || r.rule === 'region')
        ? samplePositions(mesh.grid, mesh.forms, defaults)
        : mesh.forms[0]!;
    if (!positions)
        throw new RangeError('Default pose outside mesh axis coverage');
    if (r.space === 'default-pose-canvas' && (r.rule === 'gradient' || r.rule === 'region')) {
        if (!doc.authoring)
            throw new RangeError('Canvas coordinate rules require explicit authoring canvas dimensions');
        const evaluated = evaluateDocument(doc, {}).find((m) => m.id === mesh.id);
        if (!evaluated)
            throw new RangeError('Default pose outside mesh axis coverage');
        const { width, height } = doc.authoring.canvas;
        positions = Float32Array.from(evaluated.positions, (v, i) => i % 2 ? ((1 - v) * height) / 2 : ((v + 1) * width) / 2);
        if (positions.some((v) => !Number.isFinite(v)))
            throw new RangeError('Canvas coordinate overflow');
    }
    const value = clamp(finite(r.value ?? 1)), weights = new Array<number>(positions.length / 2).fill(0), selected = new Set<number>();
    switch (r.rule) {
        case 'fill':
            weights.fill(value);
            break;
        case 'outline': {
            const edges = new Map<string, {
                a: number;
                b: number;
                count: number;
            }>();
            for (let i = 0; i < mesh.indices.length; i += 3)
                for (let j = 0; j < 3; j++) {
                    const a = mesh.indices[i + j]!, b = mesh.indices[i + ((j + 1) % 3)]!, key = `${Math.min(a, b)}:${Math.max(a, b)}`, edge = edges.get(key);
                    if (edge)
                        edge.count++;
                    else
                        edges.set(key, { a, b, count: 1 });
                }
            for (const e of edges.values())
                if (e.count === 1) {
                    weights[e.a] = value;
                    weights[e.b] = value;
                    selected.add(e.a);
                    selected.add(e.b);
                }
            break;
        }
        case 'gradient': {
            if (!r.from || !r.to || r.from.length !== 2 || r.to.length !== 2)
                throw new RangeError('Gradient requires from/to');
            [...r.from, ...r.to].forEach(finite);
            const dx = r.to[0] - r.from[0], dy = r.to[1] - r.from[1], len = finite(dx * dx + dy * dy);
            if (len <= 1e-10)
                throw new RangeError('Gradient from/to must differ');
            const start = clamp(finite(r.start ?? 0)), end = clamp(finite(r.end ?? 1));
            for (let i = 0; i < weights.length; i++) {
                const t = clamp(((positions[i * 2]! - r.from[0]) * dx + (positions[i * 2 + 1]! - r.from[1]) * dy) / len);
                weights[i] = start + (end - start) * t;
            }
            break;
        }
        case 'region': {
            if (!r.rect || r.rect.length !== 4)
                throw new RangeError('Region requires rect');
            r.rect.forEach(finite);
            const [x0, y0, x1, y1] = r.rect;
            for (let i = 0; i < weights.length; i++) {
                const x = positions[i * 2]!, y = positions[i * 2 + 1]!;
                if (x >= Math.min(x0, x1) &&
                    x <= Math.max(x0, x1) &&
                    y >= Math.min(y0, y1) &&
                    y <= Math.max(y0, y1)) {
                    weights[i] = value;
                    selected.add(i);
                }
            }
            break;
        }
        default:
            throw new RangeError('Unsupported vertex group rule (glue is not ported)');
    }
    for (let i = 0; i < weights.length; i++) {
        const x = old?.weights[i] ?? 0, y = (r.rule === 'outline' || r.rule === 'region') && !selected.has(i) ? x : weights[i]!;
        weights[i] = clamp(mode === 'max'
            ? Math.max(x, y)
            : mode === 'min'
                ? Math.min(x, y)
                : mode === 'add'
                    ? x + y
                    : mode === 'subtract'
                        ? x - y
                        : y);
    }
    return {
        ...doc,
        authoring: {
            ...a,
            vertexGroups: [
                ...(a.vertexGroups?.filter((g) => g.meshId !== r.meshId || g.name !== r.name) ?? []),
                { meshId: r.meshId, name: r.name, kind, weights },
            ],
        },
    };
}
