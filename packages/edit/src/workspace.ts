import { validateMotionConstraints, type MotionConstraints } from '../../model/src/motion-constraints';
import { checkMcpMotionChanges, checkMcpReplacement } from './motion-guard';
import { evaluateMeshSafety, GeometrySafetyError } from './geometry-safety';
import { historyBudget } from './history-storage';
import type { EditorKernel } from './kernel';
import { parseCommand, applyCommand } from './commands/registry';
import type { EditCommand } from './commands/types';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import type { History } from './vertex';
export type { EditCommand } from './commands/types';
export interface WorkspaceSnapshot {
    projectId: string;
    revision: number;
    head: string;
    document: EditorDocument;
    canUndo: boolean;
    redoBranches: readonly string[];
}
export interface WorkspaceChange {
    revision: number;
    kind: 'execute' | 'undo' | 'redo' | 'replace' | 'compact' | 'checkpoint' | 'restore';
    commands: readonly string[];
}
export interface WorkspaceHistoryNode {
    id: string;
    parentId: string | null;
    children: readonly string[];
    current: boolean;
    label?: string;
}
interface Node {
    id: string;
    parent: string | null;
    children: string[];
    document: EditorDocument;
    label?: string;
}
export class StateConflict extends Error {
    constructor() {
        super('Workspace changed; inspect again before mutating');
        this.name = 'StateConflict';
    }
}
const copy = <T>(value: T): T => structuredClone(value);
export class EditorWorkspace implements EditorKernel {
    private nodes = new Map<string, Node>();
    private head = 'n0';
    private revision = 0;
    private sequence = 0;
    private listeners = new Set<() => void>();
    private notifying = false;
    private changeListeners = new Set<(change: WorkspaceChange) => void>();
    constructor(private projectId: string, document: EditorDocument, private readonly maxNodes = 101, private readonly maxHistoryBytes = 256 * 1024 * 1024) {
        if (!/^[a-zA-Z0-9-]{1,64}$/.test(projectId) ||
            !Number.isInteger(maxNodes) ||
            maxNodes < 1 ||
            !Number.isSafeInteger(maxHistoryBytes) ||
            maxHistoryBytes < 1)
            throw new RangeError('Invalid workspace configuration');
        validateDocument(document);
        historyBudget([document], this.maxHistoryBytes);
        this.nodes.set(this.head, {
            id: this.head,
            parent: null,
            children: [],
            document: copy(document),
        });
    }
    private current(): Node {
        return this.nodes.get(this.head)!;
    }
    private guard(expected: number): void {
        if (this.notifying)
            throw new Error('Mutations during notification are forbidden');
        if (expected !== this.revision)
            throw new StateConflict();
    }
    private publish(kind: WorkspaceChange['kind'], commands: readonly string[] = []): WorkspaceSnapshot {
        this.revision++;
        this.notifying = true;
        try {
            for (const listener of [...this.changeListeners]) {
                try {
                    listener({ revision: this.revision, kind, commands: [...commands] });
                }
                catch {
                }
            }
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
        return this.inspect();
    }
    subscribeChanges(listener: (change: WorkspaceChange) => void): () => void {
        this.changeListeners.add(listener);
        return () => {
            this.changeListeners.delete(listener);
        };
    }
    historyUsage() {
        return {
            nodes: this.nodes.size,
            bytes: historyBudget([...this.nodes.values()].map((n) => n.document), this.maxHistoryBytes),
            maxNodes: this.maxNodes,
            maxBytes: this.maxHistoryBytes,
        };
    }
    subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }
    static restoreJournal(projectId: string, nodes: readonly Node[], head: string): EditorWorkspace {
        if (!nodes.length ||
            nodes.length > 101 ||
            new Set(nodes.map((n) => n.id)).size !== nodes.length)
            throw new RangeError('Invalid journal nodes');
        const seen = new Set<string>();
        for (const node of nodes) {
            if (!/^n[0-9]+$/.test(node.id) ||
                (node.parent === null ? seen.size !== 0 : !seen.has(node.parent)))
                throw new RangeError('Invalid journal ancestry');
            validateDocument(node.document);
            seen.add(node.id);
        }
        if (!seen.has(head))
            throw new RangeError('Missing journal head');
        const workspace = new EditorWorkspace(projectId, nodes[0]!.document);
        workspace.nodes.clear();
        for (const node of nodes)
            workspace.nodes.set(node.id, { ...copy(node), children: [] });
        for (const node of workspace.nodes.values())
            if (node.parent)
                workspace.nodes.get(node.parent)!.children.push(node.id);
        workspace.head = head;
        workspace.sequence = Math.max(...nodes.map((n) => Number(n.id.slice(1))));
        historyBudget(nodes.map((n) => n.document), workspace.maxHistoryBytes);
        return workspace;
    }
    journal(): {
        head: string;
        nodes: Node[];
    } {
        return copy({ head: this.head, nodes: [...this.nodes.values()] });
    }
    inspect(): WorkspaceSnapshot {
        const node = this.current();
        return {
            projectId: this.projectId,
            revision: this.revision,
            head: this.head,
            document: copy(node.document),
            canUndo: node.parent !== null,
            redoBranches: [...node.children],
        };
    }
    // Keep the origin attached to the caller even when a tool awaits a worker.
    // User edits can continue on the original workspace during those awaits.
    forMcp(): EditorKernel {
        const remote: EditorKernel = {
            forMcp: () => remote,
            setMotionConstraints: () => { throw new RangeError('动作约束只能由用户在编辑器中设置。'); },
            inspect: () => this.inspect(),
            subscribe: listener => this.subscribe(listener),
            subscribeChanges: listener => this.subscribeChanges(listener),
            historyUsage: () => this.historyUsage(),
            journal: () => this.journal(),
            history: () => this.history(),
            linearHistory: () => this.linearHistory(),
            compact: rev => this.compact(rev),
            checkpoint: (rev, label) => this.checkpoint(rev, label),
            executeInput: (rev, commands) => this.executeInput(rev, commands, 'mcp'),
            execute: (rev, commands) => this.execute(rev, commands, 'mcp'),
            commitPrepared: (rev, doc, label) => this.commitPrepared(rev, doc, label, 'mcp'),
            undo: rev => this.undo(rev, 'mcp'),
            redo: (rev, branch) => this.redo(rev, branch, 'mcp'),
            restore: (rev, id) => this.restore(rev, id, 'mcp'),
            replace: (rev, id, history, journal) => this.replace(rev, id, history, journal, 'mcp'),
        };
        return remote;
    }
    setMotionConstraints(rules: MotionConstraints): WorkspaceSnapshot {
        const document = this.current().document;
        validateMotionConstraints(rules, document);
        const authoring = document.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
        return this.publishPrepared(this.revision, {
            ...document, authoring: { ...authoring, motionConstraints: copy(rules) },
        }, '动作约束');
    }
    executeInput(expected: number, commands: readonly unknown[], origin?: 'mcp'): WorkspaceSnapshot {
        this.guard(expected);
        if (!Array.isArray(commands) || !commands.length || commands.length > 100)
            throw new RangeError('Batch requires 1–100 commands');
        return this.execute(expected, commands.map(parseCommand), origin);
    }
    execute(expected: number, commands: readonly EditCommand[], origin?: 'mcp'): WorkspaceSnapshot {
        this.guard(expected);
        if (!commands.length || commands.length > 100)
            throw new RangeError('Batch requires 1–100 commands');
        if (this.nodes.size >= this.maxNodes)
            throw new RangeError('History node budget exceeded');
        const owned = copy(commands);
        let document = this.current().document;
        for (const command of owned)
            document = applyCommand(document, command);
        return this.publishPrepared(expected, document, owned.map((c) => c.type).join(','), origin);
    }
    commitPrepared(expected: number, input: EditorDocument, label: string, origin?: 'mcp'): WorkspaceSnapshot {
        return this.publishPrepared(expected, copy(input), label, origin);
    }
    private publishPrepared(expected: number, document: EditorDocument, label: string, origin?: 'mcp'): WorkspaceSnapshot {
        this.guard(expected);
        if (this.nodes.size >= this.maxNodes)
            throw new RangeError('History node budget exceeded');
        validateDocument(document);
        if (origin === 'mcp')
            checkMcpMotionChanges(this.current().document, document);
        const violations = evaluateMeshSafety(this.current().document, document, false);
        if (violations.length)
            throw new GeometrySafetyError(violations);
        historyBudget([...this.nodes.values()].map((n) => n.document).concat(document), this.maxHistoryBytes);
        const parent = this.current(), id = `n${++this.sequence}`;
        this.nodes.set(id, { id, parent: parent.id, children: [], document });
        parent.children.push(id);
        this.head = id;
        return this.publish('execute', label.split(','));
    }
    undo(expected: number, origin?: 'mcp'): WorkspaceSnapshot {
        this.guard(expected);
        const parent = this.current().parent;
        if (parent === null)
            throw new RangeError('Nothing to undo');
        if (origin === 'mcp')
            checkMcpMotionChanges(this.current().document, this.nodes.get(parent)!.document);
        this.head = parent;
        return this.publish('undo');
    }
    redo(expected: number, branch?: string, origin?: 'mcp'): WorkspaceSnapshot {
        this.guard(expected);
        const children = this.current().children;
        if (!children.length)
            throw new RangeError('Nothing to redo');
        if (branch === undefined && children.length !== 1)
            throw new RangeError('Select a redo branch');
        const id = branch ?? children[0]!;
        if (!children.includes(id))
            throw new RangeError('Invalid redo branch');
        if (origin === 'mcp')
            checkMcpMotionChanges(this.current().document, this.nodes.get(id)!.document);
        this.head = id;
        return this.publish('redo');
    }
    compact(expected: number): WorkspaceSnapshot {
        this.guard(expected);
        const document = this.current().document, id = `n${++this.sequence}`;
        this.nodes = new Map([[id, { id, parent: null, children: [], document }]]);
        this.head = id;
        return this.publish('compact');
    }
    history(): readonly WorkspaceHistoryNode[] {
        return [...this.nodes.values()].map((node) => ({
            id: node.id,
            parentId: node.parent,
            children: [...node.children],
            current: node.id === this.head,
            ...(node.label !== undefined ? { label: node.label } : {}),
        }));
    }
    checkpoint(expected: number, label?: string): WorkspaceSnapshot {
        this.guard(expected);
        if (label !== undefined && (typeof label !== 'string' || !label.trim() || label.length > 120)) {
            throw new RangeError('Checkpoint label must contain 1..120 characters');
        }
        if (this.nodes.size >= this.maxNodes)
            throw new RangeError('History node budget exceeded');
        const document = this.current().document;
        historyBudget([...this.nodes.values()].map((node) => node.document).concat(document), this.maxHistoryBytes);
        const parent = this.head;
        const id = `n${++this.sequence}`;
        this.nodes.set(id, {
            id,
            parent,
            children: [],
            document,
            ...(label !== undefined ? { label: label.trim() } : {}),
        });
        this.nodes.get(parent)!.children.push(id);
        this.head = id;
        return this.publish('checkpoint');
    }
    restore(expected: number, nodeId: string, origin?: 'mcp'): WorkspaceSnapshot {
        this.guard(expected);
        if (!this.nodes.has(nodeId))
            throw new RangeError('History node is unavailable or was pruned');
        if (nodeId === this.head)
            return this.inspect();
        if (origin === 'mcp')
            checkMcpMotionChanges(this.current().document, this.nodes.get(nodeId)!.document);
        this.head = nodeId;
        return this.publish('restore');
    }
    linearHistory(): History<EditorDocument> {
        const past: EditorDocument[] = [];
        let parent = this.current().parent;
        while (parent !== null) {
            const node = this.nodes.get(parent)!;
            past.unshift(node.document);
            parent = node.parent;
        }
        return copy({ past, present: this.current().document, future: [] });
    }
    replace(expected: number, projectId: string, history: History<EditorDocument>, journal?: import('../../formats/src/workspace').Workspace['journal'], origin?: 'mcp'): WorkspaceSnapshot {
        this.guard(expected);
        if (journal) {
            const staged = EditorWorkspace.restoreJournal(projectId, journal.nodes, journal.head);
            if (journal.nodes.length > this.maxNodes)
                throw new RangeError('History node budget exceeded');
            historyBudget(journal.nodes.map((node) => node.document), this.maxHistoryBytes);
            if (origin === 'mcp')
                checkMcpReplacement(this.current().document, staged.current().document);
            this.nodes = staged.nodes;
            this.head = staged.head;
            this.sequence = staged.sequence;
            this.projectId = projectId;
            return this.publish('replace');
        }
        const docs = [...history.past, history.present, ...history.future];
        if (docs.length > this.maxNodes)
            throw new RangeError('History node budget exceeded');
        const staged = new EditorWorkspace(projectId, docs[0]!, this.maxNodes);
        for (let i = 1; i < docs.length; i++) {
            validateDocument(docs[i]!);
            const parent = staged.current(), id = `n${++staged.sequence}`;
            staged.nodes.set(id, { id, parent: parent.id, children: [], document: copy(docs[i]!) });
            parent.children.push(id);
            staged.head = id;
        }
        if (origin === 'mcp')
            checkMcpReplacement(this.current().document, history.present);
        this.nodes = staged.nodes;
        this.head = `n${history.past.length}`;
        this.sequence = staged.sequence;
        this.projectId = projectId;
        return this.publish('replace');
    }
}
