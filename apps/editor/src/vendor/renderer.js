const K = { CONTROL: 0, REQUEST_START: 1, REQUEST_BODY: 2, REQUEST_END: 3, RESPONSE_START: 4, RESPONSE_BODY: 5, RESPONSE_END: 6, CANCEL: 7, ERROR: 8, CREDIT: 9 };
const enc = new TextEncoder(), dec = new TextDecoder(), CHUNK = 65536;
function frame(id, type, value = new Uint8Array()) { const p = value instanceof Uint8Array ? value : enc.encode(JSON.stringify(value)); const b = new Uint8Array(p.length + 10); new DataView(b.buffer).setBigUint64(0, id); b[8] = 1; b[9] = type; b.set(p, 10); return b; }
export async function connectRenderer({ url, authorization, handler, onCredentials = () => { }, onClose = () => { }, WebSocketImpl = globalThis.WebSocket }) {
    const states = new Map();
    let ws;
    const send = (id, k, p) => { if (ws.bufferedAmount > 2 * 1024 * 1024)
        throw new Error('WS_BACKPRESSURE'); ws.send(frame(id, k, p)); };
    const dispose = s => { s.abort.abort(); s.wake?.(); try {
        s.input?.error(new Error('CANCELLED'));
    }
    catch { } states.delete(s.id); };
    async function run(s) {
        try {
            const body = new ReadableStream({ start: c => s.input = c, pull: () => send(s.id, K.CREDIT, { direction: 'request', bytes: CHUNK }) }, { highWaterMark: 0 });
            const response = await handler({ id: s.id, metadata: s.meta, body, signal: s.abort.signal, send });
            if (s.abort.signal.aborted)
                return;
            if (response.headers.has('content-encoding') && response.headers.get('content-encoding').toLowerCase() !== 'identity')
                throw new Error('UNSUPPORTED_CONTENT_ENCODING');
            send(s.id, K.RESPONSE_START, { status: response.status, headers: Array.from(response.headers.entries()) });
            if (response.body && s.meta.method !== 'HEAD') {
                const reader = response.body.getReader();
                s.abort.signal.addEventListener('abort', () => { void reader.cancel().catch(() => { }); }, { once: true });
                try {
                    while (!s.abort.signal.aborted) {
                        const { value, done } = await reader.read();
                        if (done)
                            break;
                        const b = value instanceof Uint8Array ? value : enc.encode(value);
                        for (let off = 0; off < b.length && !s.abort.signal.aborted; off += CHUNK) {
                            if (!s.credit)
                                await new Promise(r => { s.wake = r; if (s.abort.signal.aborted)
                                    r(); });
                            s.wake = undefined;
                            if (s.abort.signal.aborted)
                                return;
                            s.credit = false;
                            send(s.id, K.RESPONSE_BODY, b.subarray(off, off + CHUNK));
                        }
                    }
                }
                finally {
                    await reader.cancel().catch(() => { });
                }
            }
            if (!s.abort.signal.aborted)
                send(s.id, K.RESPONSE_END);
        }
        catch {
            if (!s.abort.signal.aborted)
                send(s.id, K.ERROR, { error: 'HANDLER_FAILED' });
        }
        finally {
            states.delete(s.id);
        }
    }
    return new Promise((resolve, reject) => {
        function open(endpoint, token) {
            ws = new WebSocketImpl(endpoint);
            ws.binaryType = 'arraybuffer';
            ws.onopen = () => send(0n, K.CONTROL, token ? { type: 'restore', authorization: token } : { type: 'new_user' });
            ws.onerror = () => reject(new Error('WS_ERROR'));
            ws.onclose = () => { for (const s of states.values())
                dispose(s); onClose(); };
            ws.onmessage = event => {
                try {
                    const b = new Uint8Array(event.data);
                    if (b.length < 10 || b.length > CHUNK + 10 || b[8] !== 1 || b[9] > K.CREDIT || (![K.REQUEST_BODY, K.RESPONSE_BODY].includes(b[9]) && b.length > 16394))
                        throw new Error('BAD_FRAME');
                    const id = new DataView(b.buffer).getBigUint64(0), type = b[9], p = b.subarray(10);
                    if (id === 0n) {
                        const m = JSON.parse(dec.decode(p));
                        if (m.type === 'error') {
                            reject(new Error(m.error));
                            return;
                        }
                        if (m.authorization) {
                            authorization = m.authorization;
                            onCredentials(m);
                        }
                        if (m.session) {
                            const target = new URL(url);
                            target.searchParams.set('session', m.session);
                            ws.onclose = null;
                            ws.close();
                            open(target.href, authorization);
                            return;
                        }
                        if (m.type === 'ready' || m.type === 'user_created')
                            resolve({ authorization, uuid: m.uuid, close: () => ws.close(), sendFrame: send, active: () => states.size });
                        return;
                    }
                    if (type === K.REQUEST_START) {
                        if (states.has(id))
                            throw new Error('DUPLICATE_ID');
                        const s = { id, meta: JSON.parse(dec.decode(p)), abort: new AbortController(), credit: false, wake: null, input: null };
                        states.set(id, s);
                        void run(s);
                        return;
                    }
                    const s = states.get(id);
                    if (!s)
                        return;
                    if (type === K.REQUEST_BODY)
                        s.input.enqueue(new Uint8Array(p));
                    else if (type === K.REQUEST_END)
                        s.input.close();
                    else if (type === K.CREDIT) {
                        s.credit = true;
                        s.wake?.();
                    }
                    else if (type === K.CANCEL || type === K.ERROR)
                        dispose(s);
                }
                catch (e) {
                    reject(e);
                    ws.close();
                }
            };
        }
        open(url, authorization);
    });
}
export async function demoHandler({ metadata: m, body, signal }) {
    const query = new URLSearchParams(m.rawQuery);
    if (m.relativePath === '/sse') {
        const count = Number(query.get('count') ?? 3);
        let sent = 0, timer;
        const stream = new ReadableStream({ start(c) { const tick = () => { if (signal.aborted) {
                clearInterval(timer);
                return;
            } c.enqueue(enc.encode(`data: ${sent++}\n\n`)); if (sent >= count) {
                clearInterval(timer);
                c.close();
            } }; timer = setInterval(tick, Number(query.get('interval') ?? 100)); signal.addEventListener('abort', () => clearInterval(timer), { once: true }); }, cancel() { clearInterval(timer); } });
        return new Response(stream, { headers: { 'content-type': 'text/event-stream' } });
    }
    if (m.relativePath === '/bytes')
        return fileResponse(m, enc.encode('0123456789'), { etag: '"demo-bytes-v1"', lastModified: new Date('2025-01-01T00:00:00Z'), cacheControl: 'public, max-age=3600' });
    if (m.relativePath === '/echo-body')
        return new Response(body, { headers: { 'content-type': 'application/octet-stream' } });
    const delay = Math.min(Number(query.get('delay') ?? 0), 1000);
    await new Promise(r => setTimeout(r, delay));
    return Response.json({ method: m.method, path: m.rawPath, query: m.rawQuery, headers: m.headers });
}
export function fileResponse(metadata, data, { contentType = 'application/octet-stream', cacheControl = 'private, max-age=0, must-revalidate', etag, lastModified, headers: extra, } = {}) {
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    const request = new Headers(metadata.headers), headers = new Headers(extra);
    headers.delete('content-encoding');
    headers.delete('content-range');
    headers.set('content-type', contentType);
    headers.set('cache-control', cacheControl);
    headers.set('accept-ranges', 'bytes');
    if (etag)
        headers.set('etag', etag);
    const modified = lastModified == null ? NaN : Math.floor(new Date(lastModified).getTime() / 1000) * 1000;
    if (Number.isFinite(modified))
        headers.set('last-modified', new Date(modified).toUTCString());
    const method = metadata.method ?? 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
        headers.set('allow', 'GET, HEAD');
        headers.delete('content-length');
        return new Response(null, { status: 405, headers });
    }
    const inm = request.get('if-none-match'), ims = Date.parse(request.get('if-modified-since') ?? '');
    const notModified = inm !== null ? (inm.trim() === '*' || (etag && inm.split(',').some(x => x.trim().replace(/^W\//, '') === etag.replace(/^W\//, '')))) : Number.isFinite(modified) && Number.isFinite(ims) && modified <= ims;
    if (notModified) {
        headers.delete('content-length');
        return new Response(null, { status: 304, headers });
    }
    let start = 0, end = bytes.length - 1, status = 200;
    const range = request.get('range'), ifRange = request.get('if-range');
    const rangeMatches = ifRange === null || (etag && !etag.startsWith('W/') && ifRange === etag) || (Number.isFinite(modified) && Date.parse(ifRange) >= modified);
    if (method === 'GET' && range && rangeMatches) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (m && (m[1] || m[2])) {
            const first = m[1] ? Number(m[1]) : null, last = m[2] ? Number(m[2]) : null;
            if ((first === null || Number.isSafeInteger(first)) && (last === null || Number.isSafeInteger(last))) {
                if (first === null || last === null || first <= last) {
                    start = first === null ? Math.max(0, bytes.length - last) : first;
                    end = first === null ? bytes.length - 1 : Math.min(last ?? bytes.length - 1, bytes.length - 1);
                    if (start >= bytes.length || end < start) {
                        headers.set('content-range', `bytes */${bytes.length}`);
                        headers.set('content-length', '0');
                        return new Response(null, { status: 416, headers });
                    }
                    status = 206;
                    headers.set('content-range', `bytes ${start}-${end}/${bytes.length}`);
                }
            }
        }
    }
    headers.set('content-length', String(status === 206 ? end - start + 1 : bytes.length));
    return new Response(method === 'HEAD' ? null : bytes.subarray(start, end + 1), { status, headers });
}
