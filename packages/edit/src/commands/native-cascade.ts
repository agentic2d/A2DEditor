import { pruneOrphanBezierControls } from '../bezier-warp';
import type { CascadeGeometryOverride } from '../../../model/src/cascade-overrides';
import type { ObjectChannelOverrides } from '../../../model/src/object-channel-overrides';
import type { ObjectBlendShape } from '../../../model/src/object-blend';
import type { CascadeChannelOverride } from '../../../model/src/cascade-overrides';
import type { EditorDocument } from '../../../model/src/document';
import { validateDocument } from '../../../model/src/document';
import type { NativeCascade } from '../../../model/src/native-cascade';
import type { EditCommand } from './types';
import { schema, exact } from './schema';
export type ObjectChannelCommand = {
    type: 'object_channels.put';
    entries: readonly ObjectChannelOverrides[] | null;
};
export type ObjectBlendCommand = {
    type: 'object_blends.put';
    shapes: readonly ObjectBlendShape[] | null;
};
export type NativeCascadeGeometryCommand = {
    type: 'native_cascade.geometry_override';
    nodeId: string;
    geometry: CascadeGeometryOverride | null;
};
export type NativeCascadeOverrideCommand = {
    type: 'native_cascade.override';
    nodeId: string;
    channels: CascadeChannelOverride | null;
};
export interface NativeCascadeCommand {
    type: 'native_cascade.put';
    cascade: NativeCascade | null;
}
export const nativeCascadeCommands = [
    {
        type: 'object_channels.put',
        schema: schema({
            type: { const: 'object_channels.put' },
            entries: { anyOf: [{ type: 'array', items: { type: 'object' } }, { type: 'null' }] },
        }),
        parse(v: Record<string, unknown>) {
            exact(v, ['type', 'entries']);
            if (v.entries !== null && !Array.isArray(v.entries))
                throw new RangeError('Invalid object overrides');
            return structuredClone(v) as unknown as EditCommand;
        },
        apply(doc: EditorDocument, command: EditCommand) {
            if (command.type !== 'object_channels.put')
                throw new RangeError('Object override command');
            const authoring = {
                canvas: { width: 512, height: 512 },
                layers: [],
                bones: [],
                ...doc.authoring,
            };
            if (command.entries === null)
                delete authoring.objectChannelOverrides;
            else
                authoring.objectChannelOverrides = structuredClone(command.entries);
            const next = { ...doc, authoring };
            validateDocument(next);
            return next;
        },
    },
    {
        type: 'object_blends.put',
        schema: schema({
            type: { const: 'object_blends.put' },
            shapes: { anyOf: [{ type: 'array', items: { type: 'object' } }, { type: 'null' }] },
        }),
        parse(v: Record<string, unknown>) {
            exact(v, ['type', 'shapes']);
            if (v.shapes !== null && !Array.isArray(v.shapes))
                throw new RangeError('Invalid object blends');
            return structuredClone(v) as unknown as EditCommand;
        },
        apply(doc: EditorDocument, command: EditCommand) {
            if (command.type !== 'object_blends.put')
                throw new RangeError('Object blend command');
            const authoring = {
                canvas: { width: 512, height: 512 },
                layers: [],
                bones: [],
                ...doc.authoring,
            };
            if (command.shapes === null)
                delete authoring.objectBlendShapes;
            else
                authoring.objectBlendShapes = structuredClone(command.shapes);
            const next = { ...doc, authoring };
            validateDocument(next);
            return next;
        },
    },
    {
        type: 'native_cascade.geometry_override',
        schema: schema({
            type: { const: 'native_cascade.geometry_override' },
            nodeId: { type: 'string' },
            geometry: { anyOf: [{ type: 'null' }, { type: 'object' }] },
        }),
        parse(v: Record<string, unknown>) {
            exact(v, ['type', 'nodeId', 'geometry']);
            if (typeof v.nodeId !== 'string' ||
                !v.nodeId ||
                v.geometry === undefined ||
                (v.geometry !== null && (typeof v.geometry !== 'object' || Array.isArray(v.geometry))))
                throw new RangeError('Invalid geometry override');
            return structuredClone(v) as unknown as EditCommand;
        },
        apply(doc: EditorDocument, command: EditCommand) {
            if (command.type !== 'native_cascade.geometry_override')
                throw new RangeError('Native geometry command');
            const graph = doc.authoring?.nativeCascade;
            if (!graph || !graph.deformers.some((n) => n.id === command.nodeId))
                throw new RangeError('Missing native override node');
            const next: EditorDocument = {
                ...doc,
                authoring: {
                    ...doc.authoring!,
                    nativeCascade: {
                        ...graph,
                        deformers: graph.deformers.map((n) => {
                            if (n.id !== command.nodeId)
                                return n;
                            const updated = { ...n };
                            if (command.geometry === null)
                                delete updated.geometryOverrides;
                            else
                                updated.geometryOverrides = structuredClone(command.geometry);
                            return updated;
                        }),
                    },
                },
            };
            validateDocument(next);
            return next;
        },
    },
    {
        type: 'native_cascade.override',
        schema: schema({
            type: { const: 'native_cascade.override' },
            nodeId: { type: 'string' },
            channels: { anyOf: [{ type: 'object' }, { type: 'null' }] },
        }),
        parse(v: Record<string, unknown>) {
            exact(v, ['type', 'nodeId', 'channels']);
            if (typeof v.nodeId !== 'string' ||
                !v.nodeId ||
                v.channels === undefined ||
                (v.channels !== null && (typeof v.channels !== 'object' || Array.isArray(v.channels))))
                throw new RangeError('Invalid channel override');
            return structuredClone(v) as unknown as EditCommand;
        },
        apply(doc: EditorDocument, command: EditCommand) {
            if (command.type !== 'native_cascade.override')
                throw new RangeError('Override command');
            const rig = doc.authoring?.nativeCascade;
            if (!rig?.deformers.some((n) => n.id === command.nodeId))
                throw new RangeError('Missing native override target');
            const next = {
                ...doc,
                authoring: {
                    ...doc.authoring!,
                    nativeCascade: {
                        ...rig,
                        deformers: rig.deformers.map((n) => {
                            if (n.id !== command.nodeId)
                                return n;
                            const node = { ...n };
                            if (command.channels === null)
                                delete node.channelOverrides;
                            else
                                node.channelOverrides = structuredClone(command.channels);
                            return node;
                        }),
                    },
                },
            };
            validateDocument(next);
            return next;
        },
    },
    {
        type: 'native_cascade.put',
        schema: schema({
            type: { const: 'native_cascade.put' },
            cascade: { anyOf: [{ type: 'object' }, { type: 'null' }] },
        }),
        parse(v: Record<string, unknown>) {
            exact(v, ['type', 'cascade']);
            if (v.cascade !== null &&
                (!v.cascade || typeof v.cascade !== 'object' || Array.isArray(v.cascade)))
                throw new RangeError('Expected cascade');
            return structuredClone(v) as unknown as EditCommand;
        },
        apply(doc: EditorDocument, command: EditCommand) {
            if (command.type !== 'native_cascade.put')
                throw new RangeError('Native command');
            if (!doc.authoring)
                throw new RangeError('Native cascade needs authoring');
            const authoring = { ...doc.authoring };
            if (command.cascade === null)
                delete authoring.nativeCascade;
            else
                authoring.nativeCascade = structuredClone(command.cascade);
            const next = pruneOrphanBezierControls({ ...doc, authoring });
            validateDocument(next);
            return next;
        },
    },
];
