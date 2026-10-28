import { decodeRequest } from './compression.js';
import { CHUNK, Kind, Numbers, cleanHeaders, failure, frame, json, parse, settings, type EnvConfig } from './protocol.js';
export interface Peer {
    send(bytes: Uint8Array): void;
    close(code: number, reason: string): void;
    buffered(): number;
}
interface Pending {
    id: bigint;
    request: Request;
    resolve: (r: Response) => void;
    started: boolean;
    sse: boolean;
    ended: boolean;
    credit: boolean;
    demand: boolean;
    responseBytes: number;
    expectedLength: number | null;
    output?: ReadableStreamDefaultController<Uint8Array>;
    reader?: ReadableStreamDefaultReader<Uint8Array>;
    uploadCredit: boolean;
    uploadWake?: () => void;
    timers: Map<string, ReturnType<typeof setTimeout>>;
    abort: () => void;
}
export class Relay {
    private ids = new Numbers();
    private pending = new Map<bigint, Pending>();
    private live = true;
    readonly config: ReturnType<typeof settings>;
    lateFrames = 0;
    constructor(private peer: Peer, env: EnvConfig) { this.config = settings(env); }
    get count() { return this.pending.size; }
    private send(id: bigint, k: Kind, payload?: unknown) { if (!this.live)
        throw new Error('OFFLINE'); if (this.peer.buffered() > 2 * 1024 * 1024)
        throw new Error('WS_BACKPRESSURE'); this.peer.send(frame(id, k, payload)); }
    private timer(p: Pending, name: string, ms: number) { this.clearTimer(p, name); p.timers.set(name, setTimeout(() => this.finish(p, 'TIMEOUT', 504), ms)); }
    private clearTimer(p: Pending, name: string) { const t = p.timers.get(name); if (t)
        clearTimeout(t); p.timers.delete(name); }
    private finish(p: Pending, error?: string, status = 502) {
        if (p.ended)
            return;
        p.ended = true;
        this.pending.delete(p.id);
        for (const t of p.timers.values())
            clearTimeout(t);
        p.timers.clear();
        p.request.signal.removeEventListener('abort', p.abort);
        p.uploadWake?.();
        if (p.reader)
            void p.reader.cancel().catch(() => { });
        else if (!p.request.body?.locked)
            void p.request.body?.cancel().catch(() => { });
        if (error) {
            if (!p.started)
                p.resolve(failure(status, error));
            else
                try {
                    p.output?.error(new Error(error));
                }
                catch { }
            ;
            try {
                this.send(p.id, Kind.CANCEL, { reason: error });
            }
            catch { }
        }
        else
            try {
                p.output?.close();
            }
            catch { }
        p.output = undefined;
        p.reader = undefined;
        p.uploadWake = undefined;
    }
    close() { if (!this.live)
        return; this.live = false; for (const p of [...this.pending.values()])
        this.finish(p, 'NO_ROUTE_TO_HOST'); }
    async handle(request: Request): Promise<Response> {
        if (!this.live)
            return failure(502, 'NO_ROUTE_TO_HOST');
        if (this.count >= this.config.maxPending)
            return failure(429, 'TOO_MANY_REQUESTS');
        try {
            request = decodeRequest(request);
        }
        catch (error) {
            return failure(error instanceof Error && error.message === 'UNSUPPORTED_CONTENT_ENCODING' ? 415 : 400, error instanceof Error ? error.message : 'INVALID_COMPRESSED_BODY');
        }
        let headers: Headers;
        try {
            headers = cleanHeaders(request.headers, true);
        }
        catch {
            return failure(431, 'BAD_HEADERS');
        }
        const length = headers.get('content-length');
        if (length !== null && (!/^\d+$/.test(length) || Number(length) > this.config.maxBody))
            return failure(413, 'BODY_TOO_LARGE');
        const id = this.ids.next();
        return new Promise<Response>(resolve => {
            const p: Pending = { id, request, resolve, started: false, sse: false, ended: false, credit: false, demand: false, responseBytes: 0, expectedLength: null, uploadCredit: false, timers: new Map(), abort: () => this.finish(p, 'HTTP_ABORTED', 499) };
            this.pending.set(id, p);
            request.signal.addEventListener('abort', p.abort, { once: true });
            if (request.signal.aborted) {
                p.abort();
                return;
            }
            const u = new URL(request.url);
            try {
                this.send(id, Kind.REQUEST_START, { method: request.method, rawPath: u.pathname, rawQuery: u.search.slice(1), relativePath: u.pathname.slice(this.config.prefix.length) || '/', headers: Array.from(headers.entries()), creditBytes: CHUNK });
            }
            catch {
                this.finish(p, 'WS_BACKPRESSURE', 503);
                return;
            }
            this.timer(p, 'total', this.config.total);
            void this.upload(p);
        });
    }
    private async upload(p: Pending) {
        try {
            if (p.request.body) {
                p.reader = p.request.body.getReader();
                let total = 0;
                while (!p.ended) {
                    this.timer(p, 'uploadIdle', this.config.idle);
                    const result = await p.reader.read();
                    this.clearTimer(p, 'uploadIdle');
                    if (result.done)
                        break;
                    if (result.value.length > 1024 * 1024)
                        throw new Error('INPUT_CHUNK_TOO_LARGE');
                    total += result.value.length;
                    if (total > this.config.maxBody)
                        throw new Error('BODY_TOO_LARGE');
                    for (let off = 0; off < result.value.length && !p.ended; off += CHUNK) {
                        if (!p.uploadCredit) {
                            this.timer(p, 'uploadStall', this.config.stall);
                            await new Promise<void>(r => p.uploadWake = r);
                            this.clearTimer(p, 'uploadStall');
                            p.uploadWake = undefined;
                        }
                        if (p.ended)
                            return;
                        p.uploadCredit = false;
                        this.send(p.id, Kind.REQUEST_BODY, result.value.subarray(off, off + CHUNK));
                    }
                }
            }
            if (!p.ended) {
                this.send(p.id, Kind.REQUEST_END);
                if (!p.started)
                    this.timer(p, 'start', this.config.start);
            }
        }
        catch (e) {
            const code = (e instanceof Error ? e.message : '') || 'UPLOAD_ERROR';
            this.finish(p, code, code === 'BODY_TOO_LARGE' ? 413 : code === 'WS_BACKPRESSURE' ? 503 : 400);
        }
    }
    private grant(p: Pending) { if (p.ended || p.credit || !p.demand)
        return; p.demand = false; p.credit = true; this.clearTimer(p, 'stall'); if (!p.sse)
        this.timer(p, 'idle', this.config.idle); try {
        this.send(p.id, Kind.CREDIT, { direction: 'response', bytes: CHUNK });
    }
    catch {
        this.finish(p, 'WS_BACKPRESSURE', 503);
    } }
    receive(data: ArrayBuffer | Uint8Array) {
        let f: ReturnType<typeof parse>;
        try {
            f = parse(data);
        }
        catch {
            this.close();
            this.peer.close(1002, 'BAD_FRAME');
            return;
        }
        const p = this.pending.get(f.id);
        if (!p) {
            this.lateFrames++;
            return;
        }
        try {
            if (f.type === Kind.CREDIT) {
                const c = json(f.payload);
                if (c.direction !== 'request' || c.bytes !== CHUNK || p.uploadCredit)
                    throw new Error('BAD_CREDIT');
                p.uploadCredit = true;
                p.uploadWake?.();
                return;
            }
            if (f.type === Kind.RESPONSE_START) {
                if (p.started)
                    throw new Error('DUPLICATE_START');
                const m = json(f.payload);
                if (!Number.isInteger(m.status) || m.status < 200 || m.status > 599)
                    throw new Error('BAD_STATUS');
                if (!Array.isArray(m.headers))
                    throw new Error('BAD_HEADERS');
                const h = cleanHeaders(m.headers);
                if (!h.has('cache-control'))
                    h.set('cache-control', 'no-store');
                h.set('x-content-type-options', 'nosniff');
                if (h.has('content-encoding') && h.get('content-encoding') !== 'identity')
                    throw new Error('RESPONSE_ENCODING_NOT_SUPPORTED');
                const l = h.get('content-length');
                if (l !== null) {
                    if (!/^\d+$/.test(l) || Number(l) > this.config.maxBody)
                        throw new Error('BAD_LENGTH');
                    p.expectedLength = Number(l);
                }
                const bodyless = p.request.method === 'HEAD' || m.status === 204 || m.status === 304 || m.status === 205;
                p.sse = (h.get('content-type') ?? '').split(';')[0].trim() === 'text/event-stream';
                p.started = true;
                this.clearTimer(p, 'start');
                if (p.sse)
                    this.clearTimer(p, 'total');
                if (bodyless) {
                    p.resolve(new Response(null, { status: m.status, headers: h }));
                    this.finish(p);
                    return;
                }
                const body = new ReadableStream<Uint8Array>({ start: c => { p.output = c; }, pull: () => { p.demand = true; this.grant(p); }, cancel: () => this.finish(p, 'HTTP_ABORTED', 499) }, { highWaterMark: 0 });
                p.resolve(new Response(body, { status: m.status, headers: h }));
                if (!p.sse)
                    this.timer(p, 'idle', this.config.idle);
                return;
            }
            if (f.type === Kind.RESPONSE_BODY) {
                if (!p.started || !p.credit || f.payload.length > CHUNK)
                    throw new Error('CREDIT_EXCEEDED');
                p.credit = false;
                p.responseBytes += f.payload.length;
                if (!p.sse && p.responseBytes > this.config.maxBody)
                    throw new Error('BODY_TOO_LARGE');
                if (p.expectedLength !== null && p.responseBytes > p.expectedLength)
                    throw new Error('LENGTH_MISMATCH');
                this.clearTimer(p, 'idle');
                p.output!.enqueue(new Uint8Array(f.payload));
                this.timer(p, 'stall', this.config.stall);
                return;
            }
            if (f.type === Kind.RESPONSE_END) {
                if (!p.started)
                    throw new Error('END_BEFORE_START');
                if (p.expectedLength !== null && p.responseBytes !== p.expectedLength)
                    throw new Error('LENGTH_MISMATCH');
                this.finish(p);
                return;
            }
            if (f.type === Kind.ERROR || f.type === Kind.CANCEL) {
                this.finish(p, 'RENDERER_ERROR');
                return;
            }
            throw new Error('BAD_SEQUENCE');
        }
        catch (e) {
            this.finish(p, e instanceof Error ? e.message : 'BAD_FRAME');
        }
    }
}
