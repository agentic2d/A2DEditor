import type { EditorDocument } from '../../../model/src/document';
import type { Swing } from '../../../model/src/deformation';
import { samplePositions } from '../../../eval/src/grid';
import { deformationCommands, swingSchema } from './deformation';
import { exact, schema, stringSchema, text } from './schema';
import type { EditCommand } from './types';
export type SwingComposeCommand = {
    type: 'swing.author';
    id: string;
    name: string;
    targets: string[];
    motions: {
        shape: NonNullable<Swing['swingAuthor']>;
        parameterIds?: string[];
    }[];
};
export function composeSwing(doc: EditorDocument, c: SwingComposeCommand): EditorDocument {
    if (!c.targets.length || !c.motions.length)
        throw new RangeError('Empty swing author request');
    if (c.targets.length > 128 || c.motions.length > 2)
        throw new RangeError('Swing author request budget exceeded');
    if (new Set(c.targets).size !== c.targets.length)
        throw new RangeError('Duplicate swing target');
    if (new Set(c.motions.map((m) => m.shape.kind)).size !== c.motions.length)
        throw new RangeError('Duplicate swing direction');
    const warps = [...(doc.authoring?.warps ?? [])];
    const meshes = [...doc.meshes];
    const resolved = new Map<string, string>();
    const groups = new Map<string | null, string[]>();
    for (const id of c.targets) {
        const mesh = meshes.find((m) => m.id === id);
        if (mesh) {
            const group = groups.get(mesh.parentId) ?? [];
            if (!group.includes(id))
                group.push(id);
            groups.set(mesh.parentId, group);
        }
        else if (warps.some((w) => w.id === id))
            resolved.set(id, id);
        else
            throw new RangeError(`Missing swing target ${id}`);
    }
    for (const [parentId, ids] of groups) {
        let n = 1;
        while ([...warps, ...meshes, ...doc.rotations].some((x) => x.id === `SwingWarp_${c.id}_${n}`))
            n++;
        const id = `SwingWarp_${c.id}_${n}`;
        const points = ids.flatMap((key) => Array.from((() => {
            const m = meshes.find((m) => m.id === key)!;
            return (samplePositions(m.grid, m.forms, Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]))) ?? m.forms[0]!);
        })()));
        const xs = points.filter((_, i) => i % 2 === 0);
        const ys = points.filter((_, i) => i % 2 === 1);
        const x = Math.min(...xs), y = Math.min(...ys);
        const width = Math.max(...xs) - x, height = Math.max(...ys) - y;
        if (!(width > 0 && height > 0))
            throw new RangeError('Degenerate swing bounds');
        const form: number[] = [];
        for (let row = 0; row <= 2; row++)
            for (let col = 0; col <= 2; col++)
                form.push(col / 2, row / 2);
        warps.push({
            id,
            parentId,
            meshIds: ids,
            bounds: [x, y, width, height],
            cols: 2,
            rows: 2,
            bilinear: false,
            axes: [],
            forms: [form],
        });
        for (const key of ids) {
            const i = meshes.findIndex((m) => m.id === key);
            meshes[i] = { ...meshes[i]!, parentId: id };
        }
        for (const meshId of ids)
            resolved.set(meshId, id);
    }
    const stem = c.name.replace(/[^a-zA-Z0-9_]/g, '') || 'Swing';
    const oldIds = new Set((doc.authoring?.swings ?? [])
        .filter((s) => s.id.startsWith(`${c.id}/`))
        .flatMap((s) => s.swingNative?.parameterIds ?? [s.parameterId]));
    const names = (base: string) => c.motions.map((m) => Array.from({ length: m.shape.segments }, (_, i) => `ParamSwing${base}${c.motions.length > 1 ? (m.shape.kind === 'LATERAL' ? '_X' : '_Y') : ''}${m.shape.segments > 1 ? `_${i + 1}` : ''}`));
    let ordinal = 1, generated = names(stem);
    while (generated.flat().some((id) => doc.parameters.some((p) => p.id === id) && !oldIds.has(id)))
        generated = names(`${stem}${++ordinal}`);
    const targets = [...new Set(c.targets.map((id) => resolved.get(id)!))];
    let next: EditorDocument = {
        ...doc,
        meshes,
        authoring: {
            ...(doc.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }),
            warps,
            swingAuthors: (doc.authoring?.swingAuthors ?? []).filter((r) => r.id !== c.id),
            swings: (doc.authoring?.swings ?? []).filter((s) => !s.id.startsWith(`${c.id}/`)),
        },
    };
    const put = deformationCommands.find((d) => d.type === 'swing.put')!;
    c.motions.forEach((motion, mi) => {
        const parameterIds = motion.parameterIds ?? generated[mi]!;
        targets.forEach((warpId, ti) => {
            const swing: Swing = {
                id: `${c.id}/${mi}/${ti}`,
                authorGroup: c.id,
                warpId,
                parameterId: parameterIds[0]!,
                amplitude: 0,
                axis: motion.shape.kind === 'LATERAL' ? 'x' : 'y',
                swingAuthor: motion.shape,
                swingNative: {
                    shape: {
                        ...motion.shape,
                        fulcrum: motion.shape.fulcrum === 'AUTO' ? 'TOP' : motion.shape.fulcrum,
                    },
                    parameterIds,
                    scale: [1, 1],
                },
            };
            next = put.apply(next, { type: 'deformation.put', kind: 'swing', value: { ...swing } });
        });
    });
    const previous = doc.authoring?.swingAuthors?.find((r) => r.id === c.id);
    const oldGenerated = (doc.authoring?.swings ?? [])
        .filter((s) => s.authorGroup === c.id)
        .map((s) => s.id);
    const projections = next.authoring!.swings!.filter((s) => s.authorGroup === c.id);
    const generatedIds = projections.map((s) => s.id);
    return {
        ...next,
        authoring: {
            ...next.authoring!,
            swingAuthors: [
                ...(doc.authoring?.swingAuthors ?? []).filter((r) => r.id !== c.id),
                {
                    id: c.id,
                    name: c.name,
                    targets: [...c.targets],
                    motions: c.motions.map((motion, mi) => ({
                        config: structuredClone(motion.shape),
                        parameterIds: [
                            ...projections.find((s) => s.id.startsWith(`${c.id}/${mi}/`))!.swingNative!
                                .parameterIds,
                        ],
                        generatedIds: projections
                            .filter((s) => s.id.startsWith(`${c.id}/${mi}/`))
                            .map((s) => s.id),
                    })),
                    journal: [
                        ...(previous?.journal ?? []),
                        {
                            added: generatedIds.filter((id) => !oldGenerated.includes(id)),
                            removed: oldGenerated.filter((id) => !generatedIds.includes(id)),
                        },
                    ],
                },
            ],
        },
    };
}
export const swingComposeCommands = [
    {
        type: 'swing.author',
        schema: schema({
            type: { const: 'swing.author' },
            id: stringSchema,
            name: stringSchema,
            targets: { type: 'array', items: stringSchema, minItems: 1 },
            motions: {
                type: 'array',
                minItems: 1,
                items: schema({
                    shape: swingSchema.properties.swingAuthor,
                    parameterIds: { type: 'array', items: stringSchema },
                }, ['shape']),
            },
        }),
        parse(v: unknown): EditCommand {
            exact(v, ['type', 'id', 'name', 'targets', 'motions']);
            text(v.id);
            text(v.name);
            return v as unknown as SwingComposeCommand;
        },
        apply(doc: EditorDocument, command: EditCommand) {
            return composeSwing(doc, command as SwingComposeCommand);
        },
    },
];
