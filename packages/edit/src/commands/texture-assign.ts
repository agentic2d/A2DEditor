import type { EditCommand } from './types';
import type { EditorDocument } from '../../../model/src/document';
import { exact, text, schema, stringSchema } from './schema';
export const textureAssignCommands = [
    {
        type: 'texture.assign',
        schema: schema({
            type: { const: 'texture.assign' },
            meshId: stringSchema,
            textureId: stringSchema,
        }),
        parse(value: Record<string, unknown>): EditCommand {
            exact(value, ['type', 'meshId', 'textureId']);
            return {
                type: 'texture.assign',
                meshId: text(value.meshId),
                textureId: text(value.textureId),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'texture.assign')
                throw new RangeError('Wrong command');
            if (!document.meshes.some((mesh) => mesh.id === command.meshId))
                throw new RangeError('Mesh not found');
            if (!(document.textures ?? []).some((texture) => texture.id === command.textureId))
                throw new RangeError('Texture not found');
            const mesh = document.meshes.find((mesh) => mesh.id === command.meshId)!;
            if (!mesh.uvs)
                throw new RangeError('Texture assignment requires mesh UVs');
            if (mesh.textureId === command.textureId)
                return document;
            return {
                ...document,
                meshes: document.meshes.map((mesh) => mesh.id === command.meshId ? { ...mesh, textureId: command.textureId } : mesh),
            };
        },
    },
];
