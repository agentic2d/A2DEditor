import { applyRegeneration } from '../regeneration-tool';
import { applyDeformationCommand } from './deformation';
import { definitions } from './builtins';
import type { EditCommand } from './types';
import type { EditorDocument } from '../../../model/src/document';
const registry = new Map(definitions.map((d) => [d.type, d]));
for (const definition of definitions)
    if ((definition.schema.properties.type as {
        const: string;
    }).const !== definition.type)
        throw new Error('Command schema/name mismatch');
if (registry.size !== definitions.length)
    throw new Error('Duplicate built-in command');
const publicDefinitions = definitions.filter((d) => d.type !== 'mesh.object.merge');
export const commandSchema = {
    oneOf: publicDefinitions.map((d) => d.schema),
};
export const commandTypes = Object.freeze(publicDefinitions.map((d) => d.type));
export function parseCommand(value: unknown): EditCommand {
    if (!value || typeof value !== 'object' || Array.isArray(value))
        throw new RangeError('Expected command');
    const v = value as Record<string, unknown>, definition = typeof v.type === 'string' ? registry.get(v.type) : undefined;
    if (!definition)
        throw new RangeError('Unsupported command');
    return definition.parse(v);
}
export function applyCommand(document: EditorDocument, command: EditCommand): EditorDocument {
    if (command.type === 'rig.regenerate')
        return applyRegeneration(document, command);
    const nativeBoneMetadataOnly = command.type === 'bone.put' &&
        (() => {
            const previous = document.authoring?.bones.find((b) => b.id === command.bone.id);
            if (!previous)
                return false;
            const geometry = (bone: typeof previous) => JSON.stringify({
                id: bone.id,
                name: bone.name,
                parentId: bone.parentId,
                head: bone.head,
                tail: bone.tail,
                parameterId: bone.parameterId,
                direction: bone.direction,
                minAngle: bone.minAngle,
                maxAngle: bone.maxAngle,
                drawableIds: bone.drawableIds,
                role: bone.role,
                deformerId: bone.deformerId,
                side: bone.side,
            });
            return geometry(previous) === geometry(command.bone);
        })();
    if (document.authoring?.nativeCascade &&
        command.type !== 'native_cascade.put' &&
        !nativeBoneMetadataOnly &&
        /^(warp|swing|skin|bone)\./.test(command.type))
        throw new RangeError('Remove native cascade before editing legacy rig geometry');
    const glues = document.authoring?.glues ?? [], warps = document.authoring?.warps ?? [];
    const affected = 'meshId' in command ? command.meshId : command.type === 'mesh.put' ? command.mesh.id : null;
    if (affected &&
        glues.some((g) => g.meshA === affected || g.meshB === affected) &&
        (command.type === 'mesh.put' ||
            (command.type === 'mesh.edge.split' && command.seamPolicy !== 'preserve') ||
            (command.type === 'mesh.vertices.duplicate' && command.seamPolicy === undefined)))
        throw new RangeError('Remove glue before topology or inverse editing; remapping not supported');
    if (affected && warps.some((w) => w.meshIds.includes(affected)) && command.type === 'vertex.move')
        throw new RangeError('Warp inverse canvas editing unsupported; edit local form instead');
    if (command.type === 'rig.bake' &&
        ((document.authoring?.warps?.length ?? 0) > 0 || (document.authoring?.glues?.length ?? 0) > 0))
        throw new RangeError('Warp/glue bake is unsupported; avoid applying deformation twice');
    if (command.type === 'deformation.put' || command.type === 'deformation.remove')
        return applyDeformationCommand(document, command);
    const definition = registry.get(command.type);
    if (!definition)
        throw new RangeError('Unsupported command');
    return definition.apply(document, command);
}
