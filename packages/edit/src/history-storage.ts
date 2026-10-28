import { EditorWorkspace } from './workspace';
import { exportWorkspace, importWorkspace } from '../../formats/src/workspace';
import { sha256 } from '../../formats/src/a2d';
import type { EditorDocument } from '../../model/src/document';
export function retainedBytes(documents: Iterable<EditorDocument>): number {
    const seen = new Set<object>();
    let bytes = 0;
    const visit = (v: unknown): void => {
        if (v === null || v === undefined)
            return;
        if (typeof v === 'string') {
            bytes += v.length * 2;
            return;
        }
        if (typeof v !== 'object') {
            bytes += 8;
            return;
        }
        if (seen.has(v))
            return;
        seen.add(v);
        bytes += 32;
        if (ArrayBuffer.isView(v)) {
            visit(v.buffer);
            return;
        }
        if (v instanceof ArrayBuffer) {
            bytes += v.byteLength;
            return;
        }
        for (const [key, value] of Object.entries(v)) {
            bytes += key.length * 2;
            visit(value);
        }
    };
    for (const doc of documents)
        visit(doc);
    return bytes;
}
export function historyBudget(documents: Iterable<EditorDocument>, limit: number): number {
    const bytes = retainedBytes(documents);
    if (bytes > limit)
        throw new RangeError('History memory budget exceeded');
    return bytes;
}
export interface JournalStore {
    put(key: string, bytes: Uint8Array): Promise<void>;
    get(key: string): Promise<Uint8Array | undefined>;
}
export async function saveJournal(store: JournalStore, workspace: EditorWorkspace): Promise<void> {
    const journal = workspace.journal();
    const snapshots: Record<string, number[]> = {};
    const nodes = [];
    for (const node of journal.nodes) {
        const bytes = await exportWorkspace({
            projectId: workspace.inspect().projectId,
            history: { past: [], present: node.document, future: [] },
        });
        const snapshot = await sha256(bytes);
        snapshots[snapshot] ??= Array.from(bytes);
        nodes.push({ ...node, document: undefined, snapshot });
    }
    await store.put(`journal:${workspace.inspect().projectId}`, new TextEncoder().encode(JSON.stringify({
        version: 2,
        snapshots,
        projectId: workspace.inspect().projectId,
        head: journal.head,
        nodes,
    })));
}
export async function loadJournal(store: JournalStore, projectId: string): Promise<EditorWorkspace | undefined> {
    const bytes = await store.get(`journal:${projectId}`);
    if (!bytes)
        return undefined;
    const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if ((value.version !== 1 && value.version !== 2) ||
        value.projectId !== projectId ||
        !Array.isArray(value.nodes) ||
        value.nodes.length > 101)
        throw new RangeError('Invalid journal');
    const nodes = [];
    const loaded = new Map<string, EditorDocument>();
    for (const node of value.nodes) {
        const archive = value.version === 1 ? node.document : value.snapshots?.[node.snapshot];
        if (!Array.isArray(archive) ||
            archive.some((n: unknown) => !Number.isInteger(n) || Number(n) < 0 || Number(n) > 255))
            throw new RangeError('Invalid journal archive');
        let document = value.version === 2 ? loaded.get(node.snapshot) : undefined;
        if (!document) {
            const saved = await importWorkspace(new Uint8Array(archive));
            if (saved.projectId !== projectId)
                throw new RangeError('Journal project mismatch');
            document = saved.history.present;
            if (value.version === 2)
                loaded.set(node.snapshot, document);
        }
        nodes.push({
            id: node.id,
            parent: node.parent,
            children: node.children,
            label: node.label,
            document,
        });
    }
    return EditorWorkspace.restoreJournal(projectId, nodes, value.head);
}
export class IndexedDbJournalStore implements JournalStore {
    constructor(private readonly name = 'a2deditor-journal') { }
    private open(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.name, 1);
            request.onupgradeneeded = () => request.result.createObjectStore('journals');
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    async put(key: string, bytes: Uint8Array): Promise<void> {
        const db = await this.open();
        try {
            await new Promise<void>((resolve, reject) => {
                const tx = db.transaction('journals', 'readwrite');
                tx.objectStore('journals').put(bytes.slice(), key);
                tx.oncomplete = () => resolve();
                tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Journal write aborted'));
            });
        }
        finally {
            db.close();
        }
    }
    async get(key: string): Promise<Uint8Array | undefined> {
        const db = await this.open();
        try {
            return await new Promise<Uint8Array | undefined>((resolve, reject) => {
                const tx = db.transaction('journals', 'readonly');
                const request = tx.objectStore('journals').get(key);
                tx.oncomplete = () => resolve(request.result as Uint8Array | undefined);
                tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Journal read aborted'));
            });
        }
        finally {
            db.close();
        }
    }
}
