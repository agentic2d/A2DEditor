import { uniqueEdges } from './mesh-selection-topology';
import type { TopologySelection } from './topology-ui';
import type { EditorKernel } from './kernel';
import type { Parameter } from '../../model/src/document';
export interface SessionSnapshot {
    revision: number;
    documentRevision: number;
    selection: readonly string[];
    parameters: Readonly<Record<string, number>>;
    parameterLocks: readonly string[];
    time: number;
    tool: string;
    topology: TopologySelection | null;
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
type Pose = Pick<SessionSnapshot, 'parameters' | 'time'>;
function checkPose({ parameters, time }: Pose, definitions: readonly Parameter[]) {
    if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters))
        throw new RangeError('Invalid preview parameters');
    for (const [id, value] of Object.entries(parameters)) {
        const p = definitions.find((p) => p.id === id);
        if (!p || !Number.isFinite(value) || value < p.min || value > p.max)
            throw new RangeError('Invalid preview parameter');
    }
    if (!Number.isFinite(time) || time < 0)
        throw new RangeError('Invalid session time/tool');
}
export class EditorSession {
    private state: SessionSnapshot;
    private temporaryPose?: Pose;
    isPreviewingPose() {
        return this.temporaryPose !== undefined;
    }
    previewPose(initial: Pose) {
        if (this.disposed || this.notifying)
            throw new Error('Cannot start pose preview');
        const definitions = this.kernel.inspect().document.parameters;
        const pose = { parameters: initial.parameters, time: initial.time };
        const active = () => !this.disposed && this.temporaryPose === pose;
        const notify = () => {
            this.state.revision++;
            this.publish();
        };
        const show = (next: Pose) => {
            if (this.notifying)
                throw new Error('Session mutation during notification');
            checkPose(next, definitions);
            pose.parameters = { ...next.parameters };
            pose.time = next.time;
            this.temporaryPose = pose;
            notify();
        };
        show(initial);
        return {
            active,
            update: (next: Pose) => {
                if (active())
                    show(next);
            },
            close: () => {
                if (!active())
                    return;
                if (this.notifying)
                    throw new Error('Session mutation during notification');
                this.temporaryPose = undefined;
                notify();
            },
        };
    }
    private autoKey: {
        motionId: string;
        time: number;
    } | null = null;
    updatePreviewParameters(parameters: Readonly<Record<string, number>>, time: number): SessionSnapshot {
        const previous = this.autoKey;
        this.autoKey = null;
        try {
            return this.update(this.inspect().revision, { parameters, time });
        }
        finally {
            this.autoKey = previous;
        }
    }
    inspectAutoKey(): {
        motionId: string;
        time: number;
    } | null {
        return this.autoKey ? { ...this.autoKey } : null;
    }
    configureAutoKey(record: {
        motionId: string;
        time: number;
    } | null): void {
        if (record) {
            const clip = this.kernel
                .inspect()
                .document.authoring?.motions?.find((m) => m.id === record.motionId);
            if (!clip || !Number.isFinite(record.time) || record.time < 0 || record.time > clip.duration)
                throw new RangeError('Invalid auto key target');
        }
        this.autoKey = record ? { ...record } : null;
    }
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
            topology: null,
            vertex: null,
            view: { zoom: 1, pan: [0, 0] },
            locked: false,
        };
        let previous = kernel.inspect().document;
        this.unsubscribe = kernel.subscribe(() => {
            this.temporaryPose = undefined;
            const s = kernel.inspect(), ids = new Set([
                ...s.document.meshes,
                ...s.document.rotations,
                ...(s.document.authoring?.parts ?? []),
                ...(s.document.authoring?.warps ?? []),
                ...(s.document.authoring?.bones ?? []),
                ...(s.document.rigPhysics?.groups ?? []),
                ...(s.document.authoring?.nativeCascade?.deformers ?? []),
                ...(s.document.authoring?.layers ?? []),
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
                topology: null,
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
    private poses: Record<string, {
        values: Record<string, number>;
        locked: string[];
    }> = {};
    authoredPoses() {
        if (this.disposed)
            throw new Error('Session disposed');
        return structuredClone(this.poses);
    }
    saveAuthoredPose(expected: number, id: string, pose: {
        values: Record<string, number>;
        locked: string[];
    }) {
        if (this.disposed)
            throw new Error('Session disposed');
        if (expected !== this.state.revision)
            throw new Error('Stale session revision');
        const next = this.update(expected, {});
        this.poses[id] = structuredClone(pose);
        return next;
    }
    restoreAuthoredPoses(poses: Record<string, {
        values: Record<string, number>;
        locked: string[];
    }>) {
        if (this.disposed)
            throw new Error('Session disposed');
        this.poses = structuredClone(poses);
    }
    inspect(): SessionSnapshot {
        return structuredClone({ ...this.state, ...this.temporaryPose });
    }
    subscribe(listener: () => void): () => void {
        if (this.disposed)
            throw new Error('Session disposed');
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }
    update(expected: number, patch: Partial<Pick<SessionSnapshot, 'selection' | 'parameters' | 'parameterLocks' | 'time' | 'tool' | 'topology' | 'vertex' | 'view' | 'locked'>>, origin?: 'mcp'): SessionSnapshot {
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
                'topology',
                'vertex',
                'view',
                'locked',
            ].includes(k)))
            throw new RangeError('Unknown session field');
        const next = { ...this.state, ...structuredClone(patch) }, d = this.kernel.inspect().document, ids = new Set([
            ...d.meshes,
            ...d.rotations,
            ...(d.authoring?.parts ?? []),
            ...(d.authoring?.warps ?? []),
            ...(d.authoring?.bones ?? []),
            ...(d.rigPhysics?.groups ?? []),
            ...(d.authoring?.nativeCascade?.deformers ?? []),
            ...(d.authoring?.layers ?? []),
        ].map((n) => n.id));
        if (!Array.isArray(next.selection) ||
            next.selection.length > 256 ||
            new Set(next.selection).size !== next.selection.length ||
            next.selection.some((id) => !ids.has(id)))
            throw new RangeError('Invalid selection');
        checkPose(next, d.parameters);
        if (!Array.isArray(next.parameterLocks) ||
            new Set(next.parameterLocks).size !== next.parameterLocks.length ||
            next.parameterLocks.some((id) => !d.parameters.some((p) => p.id === id)))
            throw new RangeError('Invalid parameter locks');
        if (patch.selection && next.topology && !next.selection.includes(next.topology.meshId))
            next.topology = null;
        if (next.topology) {
            const mesh = d.meshes.find((m) => m.id === next.topology!.meshId);
            if (!mesh || !Array.isArray(next.topology.elements) || next.topology.elements.length > 65536)
                throw new RangeError('Invalid topology selection');
            const count = mesh.forms[0]!.length / 2;
            const edges = next.topology.elements.some((e) => e.kind === 'Edge')
                ? new Set(uniqueEdges(mesh.indices).map((e) => e.endpointLow + ':' + e.endpointHigh))
                : null;
            for (const e of next.topology.elements) {
                if (e.kind === 'Vertex'
                    ? !Number.isInteger(e.index) || e.index < 0 || e.index >= count
                    : e.kind === 'Face'
                        ? !Number.isInteger(e.triangleIndex) ||
                            e.triangleIndex < 0 ||
                            e.triangleIndex >= mesh.indices.length / 3
                        : e.kind === 'Edge'
                            ? !Number.isInteger(e.endpointLow) ||
                                !Number.isInteger(e.endpointHigh) ||
                                e.endpointLow < 0 ||
                                e.endpointHigh >= count ||
                                e.endpointLow >= e.endpointHigh ||
                                !edges?.has(e.endpointLow + ':' + e.endpointHigh)
                            : true)
                    throw new RangeError('Invalid mesh element');
            }
            next.selection = [...new Set([...next.selection, next.topology.meshId])];
        }
        if (patch.selection && next.vertex && !next.selection.includes(next.vertex.meshId))
            next.vertex = null;
        if (patch.vertex)
            next.selection = [...new Set([...next.selection, patch.vertex.meshId])];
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
        if (typeof next.tool !== 'string' || !next.tool || next.tool.length > 64)
            throw new RangeError('Invalid session time/tool');
        if (patch.parameters && this.autoKey) {
            const values: Record<string, number> = {}, initialValues: Record<string, number> = {};
            for (const p of d.parameters) {
                const before = (this.temporaryPose ?? this.state).parameters[p.id] ?? p.defaultValue;
                const after = next.parameters[p.id] ?? p.defaultValue;
                if (Math.abs(after - before) >= 1e-5) {
                    values[p.id] = after;
                    initialValues[p.id] = before;
                }
            }
            if (Object.keys(values).length) {
                const current = this.kernel.inspect();
                const writer = origin === 'mcp' ? this.kernel.forMcp() : this.kernel;
                writer.execute(current.revision, [
                    {
                        type: 'motion.keys',
                        motionId: this.autoKey.motionId,
                        edit: { action: 'autoKey', values, initialValues, time: this.autoKey.time },
                    },
                ]);
                next.documentRevision = this.kernel.inspect().revision;
            }
        }
        if (patch.parameters || patch.time !== undefined)
            this.temporaryPose = undefined;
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
        this.temporaryPose = undefined;
        this.unsubscribe();
        this.listeners.clear();
    }
}
