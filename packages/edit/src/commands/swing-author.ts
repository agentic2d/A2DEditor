import { createGrid } from '../../../model/src/grid';
import { samplePositions } from '../../../eval/src/grid';
import { deformSwingNative } from '../../../eval/src/swing-native';
import type { EditorDocument } from '../../../model/src/document';
import type { Swing } from '../../../model/src/deformation';
import { validateDocument } from '../../../model/src/document';
import { resolveAuthoredSwings, resolveSwingSpace } from '../swing-author-space';
import { exact, schema, stringSchema, text } from './schema';
import type { EditCommand } from './types';
export type SwingPresetCommand = {
    type: 'swing.preset';
    id: string;
    preset: 'HAIR' | 'ACCESSORY' | 'CLOTH';
    physics: boolean;
};
const shapes = {
    HAIR: [
        [0.22, 0.04, 0.6, 0, 0.7],
        [0.1, 0, 0.5, 0.04, 0.5],
    ],
    ACCESSORY: [
        [0.3, 0.06, 0.1, 0, 0],
        [0.14, 0, 0.2, 0, 0],
    ],
    CLOTH: [
        [0.16, 0.02, 0.8, 0.04, 0.6],
        [0.08, 0, 0.7, 0.06, 0.5],
    ],
} as const;
const physicsDefaults = {
    HAIR: [0.92, 0.9, 1.3, 1.6, 1.4],
    ACCESSORY: [0.96, 0.6, 1.8, 1.8, 1.6],
    CLOTH: [0.85, 1.2, 0.9, 1.3, 1.2],
} as const;
export function applySwingPreset(doc: EditorDocument, c: SwingPresetCommand): EditorDocument {
    const a = doc.authoring;
    const swing = a?.swings?.find((s) => s.id === c.id);
    if (!a || !swing?.swingAuthor)
        throw new RangeError('Missing authored swing');
    const old = swing.swingAuthor;
    const vertical = old.kind === 'VERTICAL';
    const [magnitude, lift, softness, zoom, parallel] = shapes[c.preset][vertical ? 1 : 0];
    const shape: NonNullable<Swing['swingAuthor']> = {
        ...old,
        magnitude,
        lift,
        softness,
        zoom,
        parallel,
    };
    let next = resolveAuthoredSwings({
        ...doc,
        authoring: {
            ...a,
            swings: a.swings!.map((s) => (s.id === c.id ? { ...s, swingAuthor: shape } : s)),
        },
    });
    const resolved = next.authoring!.swings!.find((s) => s.id === c.id)!;
    const ids = resolved.swingNative!.parameterIds;
    if (next.authoring!.swings!.some((s) => s.id !== c.id &&
        !(swing.authorGroup && s.authorGroup === swing.authorGroup) &&
        (s.swingNative?.parameterIds ?? [s.parameterId]).some((id) => ids.includes(id))))
        throw new RangeError('Another swing already drives these parameters');
    const parameters = [...next.parameters];
    for (const id of ids) {
        const p = parameters.find((v) => v.id === id);
        if (p?.kind === 'blend_shape')
            throw new RangeError('Swing requires normal parameters');
        if (!p)
            parameters.push({ id, name: id, min: -1, max: 1, defaultValue: 0 });
    }
    const groupId = `PhysicsSwing_${c.id}`;
    const groups = [...(next.rigPhysics?.groups ?? []).filter((g) => g.id !== groupId)];
    const inputSpecs = vertical
        ? ([
            ['ParamAngleY', 60, 'x'],
            ['ParamBodyAngleY', 40, 'x'],
            ['ParamAngleZ', 20, 'angle'],
        ] as const)
        : ([
            ['ParamAngleX', 60, 'x'],
            ['ParamAngleZ', 60, 'angle'],
            ['ParamBodyAngleX', 40, 'x'],
            ['ParamBodyAngleZ', 40, 'angle'],
        ] as const);
    const inputs = inputSpecs
        .filter(([id]) => parameters.some((p) => p.id === id) && !ids.includes(id))
        .map(([parameter, weight, type]) => ({ parameter, weight, type, reflect: false }));
    if (c.physics && inputs.length) {
        const warp = next.authoring!.warps!.find((w) => w.id === swing.warpId)!;
        const space = resolveSwingSpace(next, warp);
        const edge = resolved.swingNative!.shape.fulcrum;
        const length = Math.fround(Math.max(3, Math.min(16, (edge === 'TOP' || edge === 'BOTTOM' ? space.height : space.width) / 30)));
        const [mobility, delay, acceleration, lateralScale, verticalScale] = physicsDefaults[c.preset];
        groups.push({
            id: groupId,
            name: c.id,
            inputs,
            outputs: ids.map((parameter, i) => ({
                parameter,
                weight: 100,
                type: 'angle',
                reflect: false,
                vertex: i + 1,
                scale: vertical ? verticalScale : lateralScale,
            })),
            segments: ids.map(() => ({
                length: Math.fround(length / ids.length),
                mobility,
                delay,
                acceleration,
            })),
            normalization: {
                positionMin: -10,
                positionDefault: 0,
                positionMax: 10,
                angleMin: -30,
                angleDefault: 0,
                angleMax: 30,
            },
        });
    }
    next = {
        ...next,
        parameters,
        rigPhysics: { version: 1, fps: next.rigPhysics?.fps ?? null, groups },
    };
    validateDocument(next);
    return next;
}
export const swingAuthorCommands = [
    {
        type: 'swing.preset',
        schema: schema({
            type: { const: 'swing.preset' },
            id: stringSchema,
            preset: { enum: ['HAIR', 'ACCESSORY', 'CLOTH'] },
            physics: { type: 'boolean' },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id', 'preset', 'physics']);
            if (!['HAIR', 'ACCESSORY', 'CLOTH'].includes(String(v.preset)) ||
                typeof v.physics !== 'boolean')
                throw new RangeError('Invalid swing preset');
            return {
                type: 'swing.preset',
                id: text(v.id),
                preset: v.preset as SwingPresetCommand['preset'],
                physics: v.physics,
            };
        },
        apply(doc: EditorDocument, c: EditCommand): EditorDocument {
            if (c.type !== 'swing.preset')
                throw new RangeError('Command mismatch');
            return applySwingPreset(doc, c);
        },
    },
];
export type SwingBakeCommand = {
    type: 'swing.bake';
    id: string;
};
export function bakeSwing(doc: EditorDocument, id: string): EditorDocument {
    const members = doc.authoring?.swings?.filter((s) => s.authorGroup === id) ?? [];
    if (members.length) {
        let next: EditorDocument = {
            ...doc,
            authoring: {
                ...doc.authoring!,
                swingAuthors: doc.authoring?.swingAuthors?.filter((r) => r.id !== id),
            },
        };
        for (const member of members)
            next = bakeSwing(next, member.id);
        return next;
    }
    const a = doc.authoring;
    const swing = a?.swings?.find((s) => s.id === id);
    if (!a || !swing?.swingAuthor || !swing.swingNative)
        throw new RangeError('Missing authored swing');
    const native = swing.swingNative;
    const warp = a.warps?.find((w) => w.id === swing.warpId);
    if (!warp)
        throw new RangeError('Missing swing warp');
    const axes = [...warp.axes];
    for (const parameterId of native.parameterIds) {
        const index = axes.findIndex((axis) => axis.parameterId === parameterId);
        const keys = [...new Set([...(index < 0 ? [] : axes[index]!.keys), -1, 0, 1])].sort((x, y) => x - y);
        if (index < 0)
            axes.push({ parameterId, keys });
        else
            axes[index] = { parameterId, keys };
    }
    const grid = createGrid(axes);
    if (grid.cellCount > 4096)
        throw new RangeError('Swing bake grid budget');
    const oldGrid = createGrid(warp.axes);
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const forms = Array.from({ length: grid.cellCount }, (_, index) => {
        const values = { ...defaults };
        let n = index;
        for (const axis of axes) {
            values[axis.parameterId] = axis.keys[n % axis.keys.length]!;
            n = Math.floor(n / axis.keys.length);
        }
        const baseValues = { ...values };
        for (const parameter of native.parameterIds)
            baseValues[parameter] = defaults[parameter] ?? 0;
        const lattice = Array.from(samplePositions(oldGrid, warp.forms.map((v) => new Float32Array(v)), baseValues) ?? new Float32Array(warp.forms[0]!));
        return deformSwingNative(lattice, warp.rows, warp.cols, native.shape, native.parameterIds.map((p) => values[p] ?? 0), lattice, ...native.scale).map(Math.fround);
    });
    const next = {
        ...doc,
        authoring: {
            ...a,
            warps: a.warps!.map((w) => (w.id === warp.id ? { ...w, axes, forms } : w)),
            swings: a.swings!.filter((s) => s.id !== id),
            swingAuthors: a.swingAuthors?.filter((r) => !r.motions.some((m) => m.generatedIds.includes(id))),
        },
    };
    validateDocument(next);
    return next;
}
export const swingBakeCommands = [
    {
        type: 'swing.bake',
        schema: schema({ type: { const: 'swing.bake' }, id: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id']);
            return { type: 'swing.bake', id: text(v.id) };
        },
        apply(doc: EditorDocument, c: EditCommand): EditorDocument {
            if (c.type !== 'swing.bake')
                throw new RangeError('Command mismatch');
            return bakeSwing(doc, c.id);
        },
    },
];
export type SwingRegenerateCommand = {
    type: 'swing.regenerate';
    id: string;
};
export const swingRegenerateCommands = [
    {
        type: 'swing.regenerate',
        schema: schema({ type: { const: 'swing.regenerate' }, id: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id']);
            return { type: 'swing.regenerate', id: text(v.id) };
        },
        apply(doc: EditorDocument, c: EditCommand): EditorDocument {
            if (c.type !== 'swing.regenerate')
                throw new RangeError('Command mismatch');
            if (doc.authoring?.swings?.some((s) => s.authorGroup === c.id && s.swingAuthor))
                return resolveAuthoredSwings(doc);
            const swing = doc.authoring?.swings?.find((s) => s.id === c.id);
            if (!swing?.swingAuthor)
                throw new RangeError('Missing authored swing');
            const ids = swing.swingNative?.parameterIds ?? [swing.parameterId];
            if (doc.authoring!.swings!.some((s) => s.id !== c.id &&
                !(swing.authorGroup && s.authorGroup === swing.authorGroup) &&
                (s.swingNative?.parameterIds ?? [s.parameterId]).some((p) => ids.includes(p))))
                throw new RangeError('Another swing already drives these parameters');
            const next = resolveAuthoredSwings(doc);
            validateDocument(next);
            return next;
        },
    },
];
