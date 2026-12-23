import { RIG_WORKSPACE_SCHEMA, LEGACY_ARCHIVE_FORMAT } from './external-protocol';
import { decodeZip, encodeZip } from './zip';
import { sha256 } from './a2d';
import { wrapA2D } from './envelope';
import { importRuntimeArchive } from './runtime-archive';
import type { Workspace } from './workspace';
export async function importRigWorkspace(files: Map<string, Uint8Array>): Promise<Workspace> {
    const parse = (path: string) => {
        const b = files.get(path);
        if (!b)
            throw new RangeError(`Missing workspace entry: ${path}`);
        return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b));
    };
    const m = parse('manifest.json');
    if (m.kind !== 'workspace' ||
        m.editable !== true ||
        m.version !== 1 ||
        m.workspaceSchemaVersion !== RIG_WORKSPACE_SCHEMA ||
        m.runtimeSchemaVersion !== '1.1-rig' ||
        m.entry !== 'model.json' ||
        !/^[a-zA-Z0-9-]{1,64}$/.test(m.projectId) ||
        !Array.isArray(m.files) ||
        m.files.length !== files.size - 1)
        throw new RangeError('Unsupported workspace manifest');
    const seen = new Set<string>();
    for (const e of m.files) {
        const b = files.get(e.path);
        if (!b ||
            e.path === 'manifest.json' ||
            seen.has(e.path) ||
            b.length !== e.bytes ||
            (await sha256(b)) !== e.sha256)
            throw new RangeError('Workspace integrity mismatch');
        seen.add(e.path);
    }
    const prefix = `workspace/${m.projectId}/`;
    const state = parse('workspace.json'), head = parse(prefix + 'HEAD.json');
    if (state.schema !== RIG_WORKSPACE_SCHEMA ||
        state.projectId !== m.projectId ||
        !Number.isInteger(state.past) ||
        state.past < 0 ||
        !Number.isInteger(state.future) ||
        state.future < 0 ||
        state.past + state.future > 100 ||
        head.nodeId !== String(state.past) ||
        !Array.isArray(head.order) ||
        head.order.length !== state.past + state.future + 1)
        throw new RangeError('Workspace history mismatch');
    const documents = [];
    for (let i = 0; i < head.order.length; i++) {
        const snapshot = `${prefix}history/snapshots/${i}.json`;
        const node = parse(`${prefix}history/nodes/${i}.json`);
        if (head.order[i] !== String(i) ||
            node.id !== String(i) ||
            node.parentId !== (i ? String(i - 1) : null) ||
            node.snapshot !== snapshot)
            throw new RangeError('Workspace node mismatch');
        const runtime = new Map([...files].filter(([path]) => (!path.startsWith('workspace/') || /[.]png$/i.test(path)) &&
            !['manifest.json', 'workspace.json'].includes(path)));
        runtime.set('model.json', files.get(snapshot)!);
        if (!runtime.get('model.json'))
            throw new RangeError('Missing workspace snapshot');
        const inventory = [];
        for (const [path, b] of runtime)
            inventory.push({ path, bytes: b.length, sha256: await sha256(b) });
        runtime.set('manifest.json', new TextEncoder().encode(JSON.stringify({
            format: 'a2deditor',
            kind: 'runtime',
            editable: false,
            version: 1,
            runtimeSchemaVersion: '1.1-rig',
            entry: 'model.json',
            requiredFeatures: m.requiredFeatures,
            files: inventory,
        })));
        documents.push(await importRuntimeArchive(wrapA2D(encodeZip(runtime), 'A2DR')));
    }
    return {
        projectId: m.projectId,
        history: {
            past: documents.slice(0, state.past),
            present: documents[state.past]!,
            future: documents.slice(state.past + 1),
        },
    };
}
function sameContent(a: unknown, b: unknown): boolean {
    if (Object.is(a, b))
        return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || a.constructor !== b.constructor)
        return false;
    if (ArrayBuffer.isView(a) && ArrayBuffer.isView(b)) {
        if (a.byteLength !== b.byteLength)
            return false;
        const left = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
        const right = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
        return left.every((v, i) => v === right[i]);
    }
    const keys = Object.keys(a);
    return (keys.length === Object.keys(b).length &&
        keys.every((k) => Object.hasOwn(b, k) && sameContent(Reflect.get(a, k), Reflect.get(b, k))));
}
export async function saveUnchangedRigWorkspace(workspace: Workspace, zip: Uint8Array) {
    const files = await decodeZip(zip);
    const original = await importRigWorkspace(files);
    if (original.projectId !== workspace.projectId ||
        !sameContent(original.history, workspace.history))
        return;
    const manifest = JSON.parse(new TextDecoder().decode(files.get('manifest.json')!));
    manifest.format = LEGACY_ARCHIVE_FORMAT;
    files.set('manifest.json', new TextEncoder().encode(JSON.stringify(manifest)));
    return wrapA2D(encodeZip(files), 'A2DW');
}
