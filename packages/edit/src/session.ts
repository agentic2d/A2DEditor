import type { EditorKernel } from './kernel';
export interface SessionSnapshot {
    revision: number;
    documentRevision: number;
    selection: readonly string[];
    parameters: Readonly<Record<string, number>>;
    parameterLocks: readonly string[];
    time: number;
    tool: string;
    vertex: {
        meshId: string;
        index: number;
    } | null;
    view: {
        zoom: number;
        pan: readonly [
            number,
            number
        ];
    };
    locked: boolean;
}
export class EditorSession {
    private state: SessionSnapshot;
    private listeners = new Set<() => void>();
    private unsubscribe: () => void;
    private disposed = false;
    private notifying = false;
    constructor(private readonly kernel: EditorKernel) {
        this.state = {
            revision: 0,
            documentRevision: kernel.inspect().revision,
            selection: [],
            parameters: {},
            parameterLocks: [],
            time: 0,
            tool: 'select',
            vertex: null,
            view: { zoom: 1, pan: [0, 0] },
            locked: false,
        };
        let previous = kernel.inspect().document;
        this.unsubscribe = kernel.subscribe(() => {
            const s = kernel.inspect(), ids = new Set([
                ...s.document.meshes,
                ...s.document.rotations,
                ...(s.document.authoring?.parts ?? []),
            ].map((n) => n.id));
            const parameters: Record<string, number> = {};
            for (const p of s.document.parameters) {
                const value = this.state.parameters[p.id];
                if (value !== undefined)
                    parameters[p.id] = Math.max(p.min, Math.min(p.max, value));
            }
            const selected = this.state.vertex, oldMesh = selected ? previous.meshes.find((m) => m.id === selected.meshId) : undefined, newMesh = selected ? s.document.meshes.find((m) => m.id === selected.meshId) : undefined;
            const stableTopology = oldMesh &&
                newMesh &&
                oldMesh.forms[0]!.length === newMesh.forms[0]!.length &&
                oldMesh.indices.length === newMesh.indices.length &&
                oldMesh.indices.every((v, i) => v === newMesh.indices[i]);
            const stableVertexIdentity = oldMesh &&
                newMesh &&
                (oldMesh.uvs?.length ?? 0) === (newMesh.uvs?.length ?? 0) &&
                (oldMesh.uvs?.every((v, i) => v === newMesh.uvs?.[i]) ?? true);
            previous = s.document;
            this.state = {
                ...this.state,
                revision: this.state.revision + 1,
                documentRevision: s.revision,
                selection: this.state.selection.filter((id) => ids.has(id)),
                vertex: stableTopology &&
                    stableVertexIdentity &&
                    this.state.vertex &&
                    s.document.meshes.some((m) => m.id === this.state.vertex!.meshId &&
                        this.state.vertex!.index < m.forms[0]!.length / 2)
                    ? this.state.vertex
                    : null,
                parameters,
                parameterLocks: this.state.parameterLocks.filter((id) => s.document.parameters.some((p) => p.id === id)),
            };
            this.publish();
        });
    }
    inspect(): SessionSnapshot {
        return structuredClone(this.state);
    }
    subscribe(listener: () => void): () => void {
        if (this.disposed)
            throw new Error('Session disposed');
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }
    update(expected: number, patch: Partial<Pick<SessionSnapshot, 'selection' | 'parameters' | 'parameterLocks' | 'time' | 'tool' | 'vertex' | 'view' | 'locked'>>): SessionSnapshot {
        if (this.notifying)
            throw new Error('Session mutation during notification');
        if (this.disposed)
            throw new Error('Session disposed');
        if (expected !== this.state.revision)
            throw new RangeError('Session changed');
        if (!patch ||
            typeof patch !== 'object' ||
            Object.keys(patch).some((k) => ![
                'selection',
                'parameters',
                'parameterLocks',
                'time',
                'tool',
                'vertex',
                'view',
                'locked',
            ].includes(k)))
            throw new RangeError('Unknown session field');
        const next = { ...this.state, ...structuredClone(patch) }, d = this.kernel.inspect().document, ids = new Set([...d.meshes, ...d.rotations, ...(d.authoring?.parts ?? [])].map((n) => n.id));
        if (!Array.isArray(next.selection) ||
            next.selection.length > 256 ||
            new Set(next.selection).size !== next.selection.length ||
            next.selection.some((id) => !ids.has(id)))
            throw new RangeError('Invalid selection');
        if (!next.parameters || typeof next.parameters !== 'object' || Array.isArray(next.parameters))
            throw new RangeError('Invalid preview parameters');
        for (const [id, value] of Object.entries(next.parameters)) {
            const p = d.parameters.find((p) => p.id === id);
            if (!p || !Number.isFinite(value) || value < p.min || value > p.max)
                throw new RangeError('Invalid preview parameter');
        }
        if (!Array.isArray(next.parameterLocks) ||
            new Set(next.parameterLocks).size !== next.parameterLocks.length ||
            next.parameterLocks.some((id) => !d.parameters.some((p) => p.id === id)))
            throw new RangeError('Invalid parameter locks');
        if (next.vertex !== null) {
            const mesh = d.meshes.find((m) => m.id === next.vertex?.meshId);
            if (!mesh ||
                !Number.isInteger(next.vertex.index) ||
                next.vertex.index < 0 ||
                next.vertex.index >= mesh.forms[0]!.length / 2)
                throw new RangeError('Invalid vertex selection');
        }
        if (typeof next.locked !== 'boolean' ||
            !next.view ||
            !Number.isFinite(next.view.zoom) ||
            next.view.zoom < 0.01 ||
            next.view.zoom > 100 ||
            !Array.isArray(next.view.pan) ||
            next.view.pan.length !== 2 ||
            !next.view.pan.every(Number.isFinite))
            throw new RangeError('Invalid view/lock');
        if (!Number.isFinite(next.time) ||
            next.time < 0 ||
            typeof next.tool !== 'string' ||
            !next.tool ||
            next.tool.length > 64)
            throw new RangeError('Invalid session time/tool');
        this.state = { ...next, revision: next.revision + 1 };
        this.publish();
        return this.inspect();
    }
    private publish() {
        this.notifying = true;
        try {
            for (const listener of [...this.listeners]) {
                try {
                    listener();
                }
                catch {
                }
            }
        }
        finally {
            this.notifying = false;
        }
    }
    dispose() {
        if (this.disposed)
            return;
        this.disposed = true;
        this.unsubscribe();
        this.listeners.clear();
    }
}
