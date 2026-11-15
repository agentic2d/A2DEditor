import { decodeZip, encodeZip } from './zip';
import { sha256 } from './a2d';
import { wrapA2D } from './envelope';
import { importRuntimeArchive } from './runtime-archive';
import type { Workspace } from './workspace';
export async function importPythonWorkspace(input: Uint8Array): Promise<Workspace> {
    const files = await decodeZip(input);
    const parse = (path: string) => {
        const b = files.get(path);
        if (!b)
            throw new RangeError(`Missing Python workspace entry: ${path}`);
        return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b));
    };
    const m = parse('manifest.json');
    if (!['a2deditor', 'a2deditor', 'A2DEditor'].includes(m.format) ||
        m.kind !== 'workspace' ||
        m.editable !== true ||
        m.version !== 1 ||
        m.workspaceSchemaVersion !== 'python-rig-workspace-1' ||
        m.runtimeSchemaVersion !== '1.1-rig' ||
        m.entry !== 'model.json' ||
        !/^[a-zA-Z0-9-]{1,64}$/.test(m.projectId) ||
        !Array.isArray(m.files) ||
        m.files.length !== files.size - 1)
        throw new RangeError('Unsupported Python workspace manifest');
    const seen = new Set<string>();
    for (const e of m.files) {
        const b = files.get(e.path);
        if (!b ||
            e.path === 'manifest.json' ||
            seen.has(e.path) ||
            b.length !== e.bytes ||
            (await sha256(b)) !== e.sha256)
            throw new RangeError('Python workspace integrity mismatch');
        seen.add(e.path);
    }
    const prefix = `workspace/${m.projectId}/`;
    const state = parse('workspace.json'), head = parse(prefix + 'HEAD.json');
    if (state.schema !== 'python-rig-workspace-1' ||
        state.projectId !== m.projectId ||
        !Number.isInteger(state.past) ||
        state.past < 0 ||
        !Number.isInteger(state.future) ||
        state.future < 0 ||
        state.past + state.future > 100 ||
        head.nodeId !== String(state.past) ||
        !Array.isArray(head.order) ||
        head.order.length !== state.past + state.future + 1)
        throw new RangeError('Python workspace history mismatch');
    const documents = [];
    for (let i = 0; i < head.order.length; i++) {
        const snapshot = `${prefix}history/snapshots/${i}.json`;
        const node = parse(`${prefix}history/nodes/${i}.json`);
        if (head.order[i] !== String(i) ||
            node.id !== String(i) ||
            node.parentId !== (i ? String(i - 1) : null) ||
            node.snapshot !== snapshot)
            throw new RangeError('Python workspace node mismatch');
        const runtime = new Map([...files].filter(([path]) => !path.startsWith('workspace/') && !['manifest.json', 'workspace.json'].includes(path)));
        runtime.set('model.json', files.get(snapshot)!);
        if (!runtime.get('model.json'))
            throw new RangeError('Missing Python workspace snapshot');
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
