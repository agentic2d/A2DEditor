import { texturePaths } from './textured';
import { importRigWorkspace, saveUnchangedRigWorkspace } from './rig-workspace';
import { RIG_WORKSPACE_SCHEMA, LEGACY_ARCHIVE_FORMAT, isArchiveFormat } from './external-protocol';
import { exportA2d, importA2d, sha256, A2D_FEATURES, STATIC_ROTATION_FEATURE } from './a2d';
import { decodeZip, encodeZip } from './zip';
import { identifyA2D, unwrapA2D, wrapA2D, RUNTIME_IMPORT_ERROR } from './envelope';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import type { History } from '../../edit/src/vertex';
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true });
export interface Workspace {
    rigSourceZip?: Uint8Array;
    projectId: string;
    history: History<EditorDocument>;
    journal?: {
        head: string;
        nodes: {
            id: string;
            parent: string | null;
            children: string[];
            label?: string;
            document: EditorDocument;
        }[];
    };
}
export function newWorkspace(doc: EditorDocument): Workspace {
    return { projectId: crypto.randomUUID(), history: { past: [], present: doc, future: [] } };
}
function runtimeDocument(doc: EditorDocument): EditorDocument {
    return {
        ...doc,
        authoring: undefined,
        deformPaths: undefined,
        viewAssets: undefined,
        materialLibrary: undefined,
        parameters: doc.parameters.map((p) => ({
            id: p.id,
            min: p.min,
            max: p.max,
            defaultValue: p.defaultValue,
        })),
    };
}
function bytes(v: unknown): Uint8Array {
    return enc.encode(JSON.stringify(v));
}
export async function exportWorkspace(workspace: Workspace, thumbnail?: Uint8Array): Promise<Uint8Array> {
    if (thumbnail && (thumbnail.length === 0 || thumbnail.length > 4 * 1024 * 1024))
        throw new RangeError('Thumbnail budget');
    const { projectId } = workspace;
    const journal = workspace.journal;
    if (journal)
        validateJournal(journal);
    const history = journal
        ? {
            past: journal.nodes
                .slice(0, journal.nodes.findIndex((n) => n.id === journal.head))
                .map((n) => n.document),
            present: journal.nodes.find((n) => n.id === journal.head)!.document,
            future: journal.nodes
                .slice(journal.nodes.findIndex((n) => n.id === journal.head) + 1)
                .map((n) => n.document),
        }
        : workspace.history;
    for (const document of [...history.past, history.present, ...history.future])
        validateDocument(document);
    if (!/^[a-zA-Z0-9-]{1,64}$/.test(projectId) || history.past.length + history.future.length > 100)
        throw new RangeError('Workspace ID/history budget');
    if (workspace.rigSourceZip && !journal && !thumbnail) {
        const preserved = await saveUnchangedRigWorkspace(workspace, workspace.rigSourceZip);
        if (preserved)
            return preserved;
    }
    const files = await decodeZip(unwrapA2D(await exportA2d(runtimeDocument(history.present))).zip);
    const runtimeManifest = JSON.parse(dec.decode(files.get('manifest.json')));
    files.delete('manifest.json');
    const docs = [...history.past, history.present, ...history.future], prefix = `workspace/${projectId}/`, head = history.past.length;
    for (let i = 0; i < docs.length; i++) {
        const metadata = docs[i]!.parameters.filter((p) => p.kind !== undefined || p.repeat !== undefined).map((p) => ({
            id: p.id,
            ...(p.kind !== undefined ? { kind: p.kind } : {}),
            ...(p.repeat !== undefined ? { repeat: p.repeat } : {}),
        }));
        if (metadata.length)
            files.set(`${prefix}history/parameter-metadata/${i}.json`, bytes(metadata));
        const names = docs[i]!.parameters.filter((p) => p.name !== undefined).map((p) => ({
            id: p.id,
            name: p.name,
        }));
        if (names.length)
            files.set(`${prefix}history/parameter-names/${i}.json`, bytes(names));
        if (docs[i]!.materialLibrary)
            files.set(`${prefix}history/materials/${i}.json`, bytes(docs[i]!.materialLibrary));
        if (docs[i]!.viewAssets)
            files.set(`${prefix}history/view-assets/${i}.json`, bytes(docs[i]!.viewAssets));
        if (docs[i]!.deformPaths)
            files.set(`${prefix}history/paths/${i}.json`, bytes(docs[i]!.deformPaths));
        if (docs[i]!.rigPhysics)
            files.set(`${prefix}history/rig-physics/${i}.json`, bytes(docs[i]!.rigPhysics));
        if (docs[i]!.authoring)
            files.set(`${prefix}history/authoring/${i}.json`, bytes(docs[i]!.authoring));
        files.set(`${prefix}history/snapshots/${i}.a2dr`, await exportA2d(runtimeDocument(docs[i]!)));
        files.set(`${prefix}history/nodes/${i}.json`, bytes({
            id: String(i),
            parentId: i ? String(i - 1) : null,
            snapshot: `${prefix}history/snapshots/${i}.a2dr`,
        }));
    }
    files.set(`${prefix}HEAD.json`, bytes({ nodeId: String(head), order: docs.map((_, i) => String(i)) }));
    files.set('workspace.json', bytes({ schema: 'web-p1-workspace-4', projectId, past: head, future: history.future.length }));
    if (journal)
        files.set(`${prefix}branches.json`, bytes({
            version: 1,
            head: journal.head,
            nodes: journal.nodes.map((node) => ({
                id: node.id,
                parent: node.parent,
                children: node.children,
                label: node.label,
            })),
        }));
    if (thumbnail)
        files.set('thumbnail.png', thumbnail);
    const resources: Record<string, string> = {};
    for (const [path, data] of [...files]) {
        if (!path.startsWith(`${prefix}history/snapshots/`))
            continue;
        const members = await decodeZip(unwrapA2D(data).zip);
        for (const [member, content] of members) {
            const address = `resources/${await sha256(content)}`;
            resources[`${path}/${member}`] = address;
            files.set(address, content);
        }
        files.delete(path);
    }
    files.set(`${prefix}resources.json`, bytes({ schema: 'workspace-resources-1', entries: resources }));
    const inventory = [];
    for (const [path, data] of files)
        inventory.push({ path, bytes: data.length, sha256: await sha256(data) });
    files.set('manifest.json', bytes({
        format: LEGACY_ARCHIVE_FORMAT,
        kind: 'workspace',
        editable: true,
        version: 1,
        workspaceSchemaVersion: 'web-p1-workspace-1',
        projectId,
        runtimeSchemaVersion: runtimeManifest.runtimeSchemaVersion,
        entry: 'model.json',
        requiredFeatures: runtimeManifest.requiredFeatures,
        files: inventory,
    }));
    return wrapA2D(encodeZip(files), 'A2DW');
}
export async function importWorkspace(input: Uint8Array): Promise<Workspace> {
    if (identifyA2D(input) === 'A2DR')
        throw new RangeError(RUNTIME_IMPORT_ERROR);
    const files = await decodeZip(unwrapA2D(input).zip);
    const parse = (path: string) => {
        const data = files.get(path);
        if (!data)
            throw new RangeError(`Missing workspace file: ${path}`);
        const text = dec.decode(data);
        if (text.length > 8 * 1024 * 1024)
            throw new RangeError('Workspace JSON budget');
        let depth = 0, quoted = false, escape = false;
        for (const c of text) {
            if (quoted) {
                if (escape)
                    escape = false;
                else if (c === '\\')
                    escape = true;
                else if (c === '"')
                    quoted = false;
            }
            else if (c === '"')
                quoted = true;
            else if (c === '{' || c === '[') {
                if (++depth > 32)
                    throw new RangeError('Workspace depth');
            }
            else if (c === '}' || c === ']')
                depth--;
        }
        return JSON.parse(text) as {
            entries: Record<string, string>;
            format: string;
            kind: string;
            editable: boolean;
            version: number;
            workspaceSchemaVersion: string;
            projectId: string;
            runtimeSchemaVersion: string;
            entry: string;
            requiredFeatures: string[];
            files: {
                path: string;
                bytes: number;
                sha256: string;
            }[];
            schema: string;
            past: number;
            future: number;
            nodeId: string;
            order: string[];
            id: string;
            parentId: string | null;
            snapshot: string;
        };
    };
    const exact = (o: object, names: string[]) => {
        if (Object.keys(o).sort().join('|') !== names.sort().join('|'))
            throw new RangeError('Unsupported workspace fields; refuse lossy load');
    };
    const m = parse('manifest.json');
    if (m.workspaceSchemaVersion === RIG_WORKSPACE_SCHEMA) {
        const rigSourceZip = unwrapA2D(input).zip.slice();
        return { ...(await importRigWorkspace(files)), rigSourceZip };
    }
    exact(m, [
        'format',
        'kind',
        'editable',
        'version',
        'workspaceSchemaVersion',
        'projectId',
        'runtimeSchemaVersion',
        'entry',
        'requiredFeatures',
        'files',
    ]);
    if ((m.format !== 'A2DEditor' && !isArchiveFormat(m.format)) ||
        m.kind !== 'workspace' ||
        m.editable !== true ||
        m.version !== 1 ||
        m.workspaceSchemaVersion !== 'web-p1-workspace-1' ||
        !['1.0-minimal', '1.0-textured'].includes(m.runtimeSchemaVersion) ||
        m.entry !== 'model.json' ||
        !/^[a-zA-Z0-9-]{1,64}$/.test(m.projectId) ||
        !Array.isArray(m.requiredFeatures) ||
        m.requiredFeatures.some((f) => ![
            ...A2D_FEATURES,
            STATIC_ROTATION_FEATURE,
            'texture.rgba8-v1',
            'mask.rect-v1',
            'physics.pendulum-fixture-v1',
        ].includes(f)))
        throw new RangeError('Unsupported or contradictory workspace manifest');
    if (!Array.isArray(m.files) || m.files.length + 1 !== files.size)
        throw new RangeError('Workspace inventory mismatch');
    const seen = new Set<string>();
    for (const item of m.files) {
        exact(item, ['path', 'bytes', 'sha256']);
        if (typeof item.path !== 'string' || item.path === 'manifest.json' || seen.has(item.path))
            throw new RangeError('Duplicate inventory');
        seen.add(item.path);
        const data = files.get(item.path);
        if (!data || item.bytes !== data.length || item.sha256 !== (await sha256(data)))
            throw new RangeError('Workspace integrity mismatch');
    }
    const images = new Set(m.runtimeSchemaVersion === '1.0-textured' ? texturePaths(files.get('model.json')!) : []);
    const resourcePrefix = `workspace/${m.projectId}/`;
    const resourceIndexPath = `${resourcePrefix}resources.json`;
    if (files.has(resourceIndexPath)) {
        const index = parse(resourceIndexPath);
        exact(index, ['schema', 'entries']);
        if (index.schema !== 'workspace-resources-1' ||
            !index.entries ||
            typeof index.entries !== 'object' ||
            Array.isArray(index.entries))
            throw new RangeError('Invalid resource index');
        const entries = Object.entries(index.entries);
        if (entries.length > 32768)
            throw new RangeError('Resource reference budget');
        const used = new Set<string>();
        let expandedBytes = 0;
        for (const [path, address] of entries) {
            if (!path.startsWith(`${resourcePrefix}history/snapshots/`) ||
                path.split('/').some((part) => !part || part === '.' || part === '..') ||
                files.has(path) ||
                typeof address !== 'string' ||
                !/^resources\/[0-9a-f]{64}$/.test(address))
                throw new RangeError('Invalid resource reference');
            const data = files.get(address);
            if (!data || address !== `resources/${await sha256(data)}`)
                throw new RangeError('Missing or corrupt resource');
            expandedBytes += data.length;
            if (expandedBytes > 512 * 1024 * 1024)
                throw new RangeError('Expanded resource budget');
            used.add(address);
        }
        for (const path of files.keys())
            if (path.startsWith('resources/') && !used.has(path) && !images.has(path))
                throw new RangeError('Unreferenced resource');
        const snapshots = new Map<string, Map<string, Uint8Array>>();
        for (const [path, address] of entries) {
            const match = path.match(/^(.*\/history\/snapshots\/[0-9]+\.a2dr)\/(.+)$/);
            if (!match)
                throw new RangeError('Invalid snapshot resource');
            const members = snapshots.get(match[1]!) ?? new Map<string, Uint8Array>();
            members.set(match[2]!, files.get(address as string)!);
            snapshots.set(match[1]!, members);
        }
        for (const [path, members] of snapshots)
            files.set(path, wrapA2D(encodeZip(members), 'A2DR'));
        for (const address of used)
            files.delete(address);
        files.delete(resourceIndexPath);
    }
    const state = parse('workspace.json'), prefix = `workspace/${m.projectId}/`, head = parse(`${prefix}HEAD.json`);
    exact(state, ['schema', 'projectId', 'past', 'future']);
    exact(head, ['nodeId', 'order']);
    if (![
        'web-p1-workspace-1',
        'web-p1-workspace-2',
        'web-p1-workspace-3',
        'web-p1-workspace-4',
    ].includes(state.schema) ||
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
    const allowed = new Set([
        'manifest.json',
        'model.json',
        'workspace.json',
        `${prefix}HEAD.json`,
        'thumbnail.png',
    ]);
    for (const path of images)
        allowed.add(path);
    if (m.requiredFeatures.includes('physics.pendulum-fixture-v1'))
        allowed.add('physics.json');
    const runtimeDoc = async (data: Uint8Array) => {
        const payload = new Map([['model.json', data]]);
        if (m.runtimeSchemaVersion === '1.0-textured') {
            for (const path of texturePaths(data)) {
                const png = files.get(path);
                if (!png)
                    throw new RangeError('Missing workspace texture');
                payload.set(path, png);
            }
        }
        if (m.requiredFeatures.includes('physics.pendulum-fixture-v1')) {
            const physics = files.get('physics.json');
            if (!physics)
                throw new RangeError('Missing physics');
            payload.set('physics.json', physics);
        }
        const inventory = [];
        for (const [path, b] of payload)
            inventory.push({ path, bytes: b.length, sha256: await sha256(b) });
        payload.set('manifest.json', bytes({
            format: LEGACY_ARCHIVE_FORMAT,
            kind: 'runtime',
            editable: false,
            version: 1,
            runtimeSchemaVersion: m.runtimeSchemaVersion,
            entry: 'model.json',
            requiredFeatures: m.requiredFeatures,
            files: inventory,
        }));
        return importA2d(wrapA2D(encodeZip(payload), 'A2DR'));
    };
    const docs: EditorDocument[] = [];
    for (let i = 0; i < head.order.length; i++) {
        if (head.order[i] !== String(i))
            throw new RangeError('Invalid history order');
        const nodePath = `${prefix}history/nodes/${i}.json`, snapshot = `${prefix}history/snapshots/${i}.${state.schema !== 'web-p1-workspace-1' ? 'a2dr' : 'json'}`, node = parse(nodePath);
        exact(node, ['id', 'parentId', 'snapshot']);
        allowed.add(nodePath);
        allowed.add(snapshot);
        if (node.id !== String(i) ||
            node.parentId !== (i ? String(i - 1) : null) ||
            node.snapshot !== snapshot)
            throw new RangeError('Invalid history node');
        const data = files.get(snapshot);
        if (!data)
            throw new RangeError('Missing snapshot');
        const document = state.schema !== 'web-p1-workspace-1' ? await importA2d(data) : await runtimeDoc(data);
        const materialPath = `${prefix}history/materials/${i}.json`;
        if (files.has(materialPath)) {
            allowed.add(materialPath);
            document.materialLibrary = JSON.parse(dec.decode(files.get(materialPath)!));
            validateDocument(document);
        }
        const viewAssetsPath = `${prefix}history/view-assets/${i}.json`;
        if (files.has(viewAssetsPath)) {
            allowed.add(viewAssetsPath);
            document.viewAssets = JSON.parse(dec.decode(files.get(viewAssetsPath)!));
            validateDocument(document);
        }
        const pathsPath = `${prefix}history/paths/${i}.json`;
        if (files.has(pathsPath)) {
            allowed.add(pathsPath);
            document.deformPaths = JSON.parse(dec.decode(files.get(pathsPath)!));
            validateDocument(document);
        }
        const physicsPath = `${prefix}history/rig-physics/${i}.json`;
        if (files.has(physicsPath)) {
            allowed.add(physicsPath);
            document.rigPhysics = JSON.parse(dec.decode(files.get(physicsPath)!));
            validateDocument(document);
        }
        const authoringPath = `${prefix}history/authoring/${i}.json`;
        if (files.has(authoringPath)) {
            allowed.add(authoringPath);
            document.authoring = JSON.parse(dec.decode(files.get(authoringPath)!));
            validateDocument(document);
        }
        if (state.schema === 'web-p1-workspace-3' || state.schema === 'web-p1-workspace-4') {
            const namesPath = `${prefix}history/parameter-names/${i}.json`;
            const metadataPath = `${prefix}history/parameter-metadata/${i}.json`;
            if (state.schema === 'web-p1-workspace-4' && files.has(metadataPath)) {
                allowed.add(metadataPath);
                const rows = parse(metadataPath);
                if (!Array.isArray(rows) || rows.length > 256)
                    throw new RangeError('Parameter metadata budget');
                const seen = new Set<string>();
                for (const row of rows) {
                    if (!row ||
                        typeof row !== 'object' ||
                        Object.keys(row).some((k) => !['id', 'kind', 'repeat'].includes(k)) ||
                        typeof row.id !== 'string' ||
                        seen.has(row.id) ||
                        !document.parameters.some((p) => p.id === row.id) ||
                        (row.kind === undefined && row.repeat === undefined) ||
                        (row.kind !== undefined && !['normal', 'blend_shape'].includes(row.kind)) ||
                        (row.repeat !== undefined && typeof row.repeat !== 'boolean'))
                        throw new RangeError('Invalid parameter metadata');
                    seen.add(row.id);
                    document.parameters = document.parameters.map((p) => p.id === row.id ? { ...p, ...row } : p);
                }
            }
            if (files.has(namesPath)) {
                allowed.add(namesPath);
                const names = parse(namesPath);
                if (!Array.isArray(names) || names.length > 256)
                    throw new RangeError('Invalid parameter names');
                const labels = new Map<string, string>();
                for (const entry of names) {
                    exact(entry, ['id', 'name']);
                    if (typeof entry.id !== 'string' ||
                        typeof entry.name !== 'string' ||
                        labels.has(entry.id) ||
                        !document.parameters.some((p) => p.id === entry.id))
                        throw new RangeError('Invalid parameter name reference');
                    labels.set(entry.id, entry.name);
                }
                document.parameters = document.parameters.map((p) => labels.has(p.id) ? { ...p, name: labels.get(p.id)! } : p);
            }
        }
        validateDocument(document);
        docs.push(document);
    }
    if (files.has(`${prefix}branches.json`))
        allowed.add(`${prefix}branches.json`);
    if ([...files.keys()].some((p) => !allowed.has(p)))
        throw new RangeError('Unsupported workspace data: refuse destructive save');
    const current = await runtimeDoc(files.get('model.json')!);
    const headBytes = files.get(`${prefix}history/snapshots/${state.past}.${state.schema !== 'web-p1-workspace-1' ? 'a2dr' : 'json'}`)!;
    const headModel = state.schema !== 'web-p1-workspace-1'
        ? (await decodeZip(unwrapA2D(headBytes).zip)).get('model.json')
        : headBytes;
    if (dec.decode(files.get('model.json')) !== dec.decode(headModel))
        throw new RangeError('Runtime/editor revision mismatch');
    current.parameters = current.parameters.map((p) => {
        const saved = docs[state.past]!.parameters.find((q) => q.id === p.id);
        return saved ? { ...saved } : p;
    });
    if (docs[state.past]!.viewAssets)
        current.viewAssets = docs[state.past]!.viewAssets;
    if (docs[state.past]!.deformPaths)
        current.deformPaths = docs[state.past]!.deformPaths;
    if (docs[state.past]!.rigPhysics)
        current.rigPhysics = docs[state.past]!.rigPhysics;
    if (docs[state.past]!.authoring)
        current.authoring = docs[state.past]!.authoring;
    if (docs[state.past]!.materialLibrary)
        current.materialLibrary = docs[state.past]!.materialLibrary;
    validateDocument(current);
    let journal: Workspace['journal'];
    const branchBytes = files.get(`${prefix}branches.json`);
    if (branchBytes) {
        const graph = JSON.parse(dec.decode(branchBytes));
        if (graph.version !== 1 || !Array.isArray(graph.nodes) || graph.nodes.length !== docs.length)
            throw new RangeError('Invalid branch schema');
        journal = {
            head: graph.head,
            nodes: graph.nodes.map((node: object, i: number) => ({ ...node, document: docs[i]! })),
        };
        validateJournal(journal!);
    }
    return {
        journal,
        projectId: m.projectId,
        history: {
            past: docs.slice(0, state.past),
            present: current,
            future: docs.slice(state.past + 1),
        },
    };
}
export async function loadPlayable(input: Uint8Array): Promise<EditorDocument> {
    if (identifyA2D(input) !== 'A2DR')
        return (await importWorkspace(input)).history.present;
    const entries = await decodeZip(unwrapA2D(input).zip);
    if (entries.has('runtime.json') ||
        entries.has('lowering.json') ||
        (entries.has('model.json') &&
            JSON.parse(new TextDecoder().decode(entries.get('model.json'))).runtimeSchemaVersion ===
                '1.1-rig'))
        return (await import('./runtime-archive')).importRuntimeArchive(input);
    return importA2d(input);
}
function validateJournal(journal: NonNullable<Workspace['journal']>): void {
    if (!journal.nodes.length || journal.nodes.length > 101)
        throw new RangeError('Branch budget');
    const seen = new Map<string, (typeof journal.nodes)[number]>();
    for (const node of journal.nodes) {
        if (!/^n[0-9]+$/.test(node.id) ||
            seen.has(node.id) ||
            (node.parent === null ? seen.size !== 0 : !seen.has(node.parent)) ||
            !Array.isArray(node.children) ||
            (node.label !== undefined && (typeof node.label !== 'string' || node.label.length > 256)))
            throw new RangeError('Invalid branch ancestry');
        seen.set(node.id, node);
    }
    if (!seen.has(journal.head))
        throw new RangeError('Missing branch head');
    for (const node of journal.nodes) {
        const children = journal.nodes
            .filter((child) => child.parent === node.id)
            .map((child) => child.id);
        if (children.length !== node.children.length ||
            new Set(node.children).size !== children.length ||
            node.children.some((id) => !children.includes(id)))
            throw new RangeError('Invalid branch children');
    }
}
