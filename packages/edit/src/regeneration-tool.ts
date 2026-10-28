import type { VertexProvenance } from './mesh-reindex';
import { regenerate } from './regeneration';
import { generatedDocument, type GeneratedRig } from '../../model/src/regeneration';
import type { EditorDocument } from '../../model/src/document';
import type { EditCommand } from './commands/types';
import { exact, schema, object } from './commands/schema';
export type RegenerationCommand = {
    type: 'rig.regenerate';
    generated: GeneratedRig;
    seed: boolean;
    provenance?: Record<string, VertexProvenance>;
};
export const regenerationCommands = [
    {
        type: 'rig.regenerate',
        schema: schema({
            type: { const: 'rig.regenerate' },
            generated: { type: 'object' },
            seed: { type: 'boolean' },
            provenance: { type: 'object' },
        }),
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'rig.regenerate')
                throw new RangeError('Command type mismatch');
            return applyRegeneration(document, command);
        },
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'generated', 'seed', 'provenance']);
            if (!object(v.generated) || typeof v.seed !== 'boolean')
                throw new RangeError('Expected generated rig and seed flag');
            const generated = v.generated as unknown as GeneratedRig;
            generatedDocument(generated);
            if (v.provenance !== undefined && !object(v.provenance))
                throw new RangeError('Expected provenance object');
            return {
                type: 'rig.regenerate',
                generated: structuredClone(generated),
                seed: v.seed,
                ...(v.provenance
                    ? { provenance: structuredClone(v.provenance) as Record<string, VertexProvenance> }
                    : {}),
            };
        },
    },
];
export function applyRegeneration(doc: EditorDocument, command: RegenerationCommand): EditorDocument {
    const result = regenerate(doc, command.generated, command.seed, command.provenance);
    return {
        ...result.document,
        authoring: {
            ...result.document.authoring!,
            regeneration: {
                ...result.document.authoring!.regeneration!,
                issues: result.issues,
            },
        },
    };
}
