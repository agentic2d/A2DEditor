export interface LegacySplitReferenceConfig {
    layerOverrides?: Readonly<Record<string, unknown>>;
    parentOverrides?: Readonly<Record<string, unknown>>;
    drawOrderOverrides?: Readonly<Record<string, unknown>>;
    meshOverrides?: Readonly<Record<string, unknown>>;
    deletedLayerIds?: readonly string[];
    layerVisibility?: Readonly<Record<string, unknown>>;
    rigEdits?: {
        assetLayers?: Readonly<Record<string, unknown>>;
        calibrationLayerIds?: readonly string[];
        structureEdits?: readonly unknown[];
        authoringJournal?: readonly unknown[];
        keyformSetEdits?: readonly {
            target: {
                id: string;
            };
        }[];
        keyformDeleteEdits?: readonly {
            target: {
                id: string;
            };
        }[];
        keyformCopyEdits?: readonly {
            sourceTarget: {
                id: string;
            };
            destinationTarget: {
                id: string;
            };
        }[];
        warpEdits?: readonly {
            meshIds: readonly string[];
        }[];
    };
}
export class LegacySplitReferences {
    private readonly tracked = new Set<string>();
    private readonly quoted = new Set<string>();
    private readonly commands: string[];
    constructor(config: LegacySplitReferenceConfig) {
        const edits = config.rigEdits ?? {};
        for (const map of [
            config.layerOverrides,
            config.parentOverrides,
            config.drawOrderOverrides,
            config.meshOverrides,
            config.layerVisibility,
            edits.assetLayers,
        ]) {
            for (const id of Object.keys(map ?? {}))
                this.tracked.add(id);
        }
        for (const id of [...(config.deletedLayerIds ?? []), ...(edits.calibrationLayerIds ?? [])]) {
            this.tracked.add(id);
        }
        for (const edit of [...(edits.keyformSetEdits ?? []), ...(edits.keyformDeleteEdits ?? [])]) {
            this.tracked.add(edit.target.id);
        }
        for (const edit of edits.keyformCopyEdits ?? []) {
            this.tracked.add(edit.sourceTarget.id);
            this.tracked.add(edit.destinationTarget.id);
        }
        for (const edit of edits.warpEdits ?? []) {
            for (const id of edit.meshIds)
                this.tracked.add(id);
        }
        this.commands = [...(edits.structureEdits ?? []), ...(edits.authoringJournal ?? [])].map((command) => JSON.stringify(command) ?? '');
        for (const text of this.commands) {
            let open = text.indexOf('"');
            while (open >= 0) {
                const close = text.indexOf('"', open + 1);
                if (close < 0)
                    break;
                const value = text.slice(open + 1, close);
                if (value.endsWith(':r') || value.endsWith(':l'))
                    this.quoted.add(value);
                open = close;
            }
        }
    }
    preserves(sourceId: string): boolean {
        return [`${sourceId}:r`, `${sourceId}:l`].some((id) => this.tracked.has(id) ||
            (id.includes('"')
                ? this.commands.some((text) => text.includes(`"${id}"`))
                : this.quoted.has(id)));
    }
}
