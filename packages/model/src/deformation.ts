import type { SwingNativeShape } from './swing-native';
import type { EditorDocument } from './document';
import { createGrid } from './grid';
export interface Warp {
    id: string;
    parentId: string | null;
    meshIds: readonly string[];
    bounds: readonly [
        number,
        number,
        number,
        number
    ];
    cols: number;
    rows: number;
    bilinear: boolean;
    axes: readonly {
        parameterId: string;
        keys: readonly number[];
    }[];
    forms: readonly (readonly number[])[];
}
export interface Glue {
    id: string;
    meshA: string;
    meshB: string;
    intensity: number;
    pairs: readonly {
        a: number;
        b: number;
        weightA: number;
        weightB: number;
    }[];
}
export interface Swing {
    authorGroup?: string;
    id: string;
    warpId: string;
    parameterId: string;
    amplitude: number;
    swingAuthor?: Omit<SwingNativeShape, 'fulcrum'> & {
        fulcrum: SwingNativeShape['fulcrum'] | 'AUTO';
    };
    swingNative?: {
        shape: SwingNativeShape;
        parameterIds: readonly string[];
        scale: readonly [
            number,
            number
        ];
    };
    axis: 'x' | 'y';
}
export interface ModelPreset {
    id: string;
    name: string;
    parameters: Readonly<Record<string, number>>;
}
export function validateDeformation(doc: EditorDocument): void {
    const a = doc.authoring;
    if (!a)
        return;
    const ids = new Set<string>();
    const unique = (id: string) => {
        if (typeof id !== 'string' || !id || id.length > 64 || ids.has(id))
            throw new RangeError('Invalid deformation id');
        ids.add(id);
    };
    const exact = (v: object, keys: string[]) => {
        if (Object.keys(v).sort().join('|') !== keys.sort().join('|'))
            throw new RangeError('Invalid deformation fields');
    };
    const warps = a.warps ?? [], glues = a.glues ?? [], swings = a.swings ?? [], presets = a.modelPresets ?? [];
    if (![warps, glues, swings, presets].every((v) => Array.isArray(v) && v.length <= 128))
        throw new RangeError('Deformation budget');
    for (const w of warps) {
        unique(w.id);
        exact(w, ['id', 'parentId', 'meshIds', 'bounds', 'cols', 'rows', 'bilinear', 'axes', 'forms']);
        if (!Number.isInteger(w.cols) ||
            !Number.isInteger(w.rows) ||
            w.cols < 1 ||
            w.rows < 1 ||
            w.cols > 32 ||
            w.rows > 32 ||
            typeof w.bilinear !== 'boolean' ||
            !Array.isArray(w.bounds) ||
            w.bounds.length !== 4 ||
            w.bounds.some((v) => !Number.isFinite(v)) ||
            w.bounds[2] <= 0 ||
            w.bounds[3] <= 0 ||
            !Array.isArray(w.meshIds) ||
            !w.meshIds.length ||
            new Set(w.meshIds).size !== w.meshIds.length ||
            w.meshIds.some((id) => !doc.meshes.some((m) => m.id === id)))
            throw new RangeError('Invalid warp');
        if (!Array.isArray(w.axes) || w.axes.length > 4)
            throw new RangeError('Warp axis budget');
        if (w.axes.some((axis) => !axis ||
            !Array.isArray(axis.keys) ||
            Object.keys(axis).sort().join('|') !== 'keys|parameterId'))
            throw new RangeError('Invalid warp axis');
        const grid = createGrid(w.axes);
        if (grid.cellCount > 256 ||
            w.axes.some((axis) => !doc.parameters.some((p) => p.id === axis.parameterId && axis.keys.every((k: number) => k >= p.min && k <= p.max))) ||
            !Array.isArray(w.forms) ||
            w.forms.length !== grid.cellCount ||
            w.forms.some((form) => !Array.isArray(form) ||
                form.length !== (w.cols + 1) * (w.rows + 1) * 2 ||
                form.some((v) => !Number.isFinite(v))))
            throw new RangeError('Invalid warp forms');
    }
    for (const w of warps) {
        if (w.parentId !== null && typeof w.parentId !== 'string')
            throw new RangeError('Invalid warp parent');
        const seen = new Set([w.id]);
        let p = w.parentId;
        while (p !== null) {
            const parent = warps.find((item) => item.id === p);
            if (!parent || seen.has(p) || w.meshIds.some((id) => !parent.meshIds.includes(id)))
                throw new RangeError('Invalid warp hierarchy');
            if (seen.size >= 32)
                throw new RangeError('Warp nesting budget');
            seen.add(p);
            p = parent.parentId;
        }
    }
    for (const m of doc.meshes) {
        const active = warps.filter((w) => w.meshIds.includes(m.id));
        if (active.filter((w) => !active.some((other) => other.parentId === w.id)).length > 1)
            throw new RangeError('Mesh has unrelated warps');
    }
    for (const g of glues) {
        unique(g.id);
        exact(g, ['id', 'meshA', 'meshB', 'intensity', 'pairs']);
        const ma = doc.meshes.find((m) => m.id === g.meshA), mb = doc.meshes.find((m) => m.id === g.meshB);
        if (!ma ||
            !mb ||
            ma === mb ||
            !Number.isFinite(g.intensity) ||
            g.intensity < 0 ||
            g.intensity > 1 ||
            !Array.isArray(g.pairs) ||
            !g.pairs.length ||
            g.pairs.length > 65536)
            throw new RangeError('Invalid glue');
        const pairs = new Set<string>();
        for (const p of g.pairs) {
            exact(p, ['a', 'b', 'weightA', 'weightB']);
            if (!Number.isInteger(p.a) ||
                !Number.isInteger(p.b) ||
                p.a < 0 ||
                p.b < 0 ||
                p.a >= ma.forms[0]!.length / 2 ||
                p.b >= mb.forms[0]!.length / 2 ||
                ![p.weightA, p.weightB].every((v) => Number.isFinite(v) && v >= 0 && v <= 1) ||
                pairs.has(`${p.a}:${p.b}`))
                throw new RangeError('Invalid glue pair');
            pairs.add(`${p.a}:${p.b}`);
        }
    }
    for (const s of swings) {
        unique(s.id);
        if (s.authorGroup !== undefined && (typeof s.authorGroup !== 'string' || !s.authorGroup.trim()))
            throw new RangeError('Invalid swing author group');
        exact(s, [
            'id',
            'warpId',
            'parameterId',
            'amplitude',
            'axis',
            ...(s.swingNative ? ['swingNative'] : []),
            ...(s.swingAuthor ? ['swingAuthor'] : []),
            ...(s.authorGroup !== undefined ? ['authorGroup'] : []),
        ]);
        if (!warps.some((w) => w.id === s.warpId) ||
            !doc.parameters.some((p) => p.id === s.parameterId && p.min < p.max) ||
            !Number.isFinite(s.amplitude) ||
            Math.abs(s.amplitude) > 10 ||
            !['x', 'y'].includes(s.axis))
            throw new RangeError('Invalid swing');
    }
    for (const s of swings) {
        if (s.swingAuthor !== undefined) {
            const author = s.swingAuthor;
            if (!author || typeof author !== 'object')
                throw new RangeError('Invalid swing author');
            if (!['AUTO', 'TOP', 'BOTTOM', 'LEFT', 'RIGHT'].includes(author.fulcrum))
                throw new RangeError('Invalid author fulcrum');
            const { swingAuthor: _author, ...binding } = s;
            void _author;
            validateDeformation({
                ...doc,
                authoring: {
                    ...a,
                    swings: [
                        {
                            ...binding,
                            swingNative: {
                                ...s.swingNative!,
                                shape: { ...author, fulcrum: author.fulcrum === 'AUTO' ? 'TOP' : author.fulcrum },
                            },
                        },
                    ],
                },
            });
            if (!s.swingNative)
                throw new RangeError('Swing author requires native binding');
        }
        if (!s.swingNative)
            continue;
        const native = s.swingNative;
        exact(native, ['shape', 'parameterIds', 'scale']);
        const shape = native.shape;
        exact(shape, [
            'version',
            'kind',
            'fulcrum',
            'flip',
            'magnitude',
            'lift',
            'softness',
            'zoom',
            'segments',
            'parallel',
            'placement',
        ]);
        exact(shape.placement, ['tilt', 'x', 'y']);
        if (shape.version !== 1 ||
            !['LATERAL', 'VERTICAL'].includes(shape.kind) ||
            !['TOP', 'BOTTOM', 'LEFT', 'RIGHT'].includes(shape.fulcrum) ||
            typeof shape.flip !== 'boolean' ||
            !Number.isInteger(shape.segments) ||
            shape.segments < 1 ||
            shape.segments > 3 ||
            ![shape.magnitude, shape.lift, shape.softness, shape.zoom, shape.parallel].every((v) => Number.isFinite(v) && v >= 0 && v <= 1) ||
            !Object.values(shape.placement).every((v) => Number.isFinite(v)) ||
            Math.abs(shape.placement.tilt) > 75 ||
            Math.abs(shape.placement.x) > 1 ||
            Math.abs(shape.placement.y) > 1 ||
            !Array.isArray(native.parameterIds) ||
            native.parameterIds.length !== shape.segments ||
            !native.parameterIds.every((id) => doc.parameters.some((p) => p.id === id && p.min < p.max)) ||
            !Array.isArray(native.scale) ||
            native.scale.length !== 2 ||
            !native.scale.every((v) => Number.isFinite(v) && v > 0))
            throw new RangeError('Invalid native Swing v1');
    }
    for (const p of presets) {
        unique(p.id);
        exact(p, ['id', 'name', 'parameters']);
        if (typeof p.name !== 'string' ||
            !p.name ||
            p.name.length > 120 ||
            !p.parameters ||
            typeof p.parameters !== 'object' ||
            Array.isArray(p.parameters) ||
            Object.keys(p.parameters).length > 256)
            throw new RangeError('Invalid preset');
        for (const [id, v] of Object.entries(p.parameters)) {
            const axis = doc.parameters.find((p) => p.id === id);
            if (!axis || !Number.isFinite(v) || v < axis.min || v > axis.max)
                throw new RangeError('Invalid preset parameter');
        }
    }
}
