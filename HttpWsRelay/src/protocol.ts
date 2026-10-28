export const VERSION = 1, HEADER = 10, CHUNK = 64 * 1024, META = 16 * 1024;
export enum Kind {
    CONTROL = 0,
    REQUEST_START = 1,
    REQUEST_BODY = 2,
    REQUEST_END = 3,
    RESPONSE_START = 4,
    RESPONSE_BODY = 5,
    RESPONSE_END = 6,
    CANCEL = 7,
    ERROR = 8,
    CREDIT = 9
}
export const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', { fatal: true });
export function frame(id: bigint, type: Kind, payload: Uint8Array | unknown = new Uint8Array()): Uint8Array {
    const bytes = payload instanceof Uint8Array ? payload : encoder.encode(JSON.stringify(payload));
    if (bytes.length > (type === Kind.REQUEST_BODY || type === Kind.RESPONSE_BODY ? CHUNK : META))
        throw new Error('FRAME_TOO_LARGE');
    const result = new Uint8Array(HEADER + bytes.length), v = new DataView(result.buffer);
    v.setBigUint64(0, id, false);
    result[8] = VERSION;
    result[9] = type;
    result.set(bytes, HEADER);
    return result;
}
export function parse(data: ArrayBuffer | Uint8Array) { const b = data instanceof Uint8Array ? data : new Uint8Array(data); if (b.length < HEADER || b.length > HEADER + CHUNK || b[8] !== VERSION || b[9] > Kind.CREDIT)
    throw new Error('BAD_FRAME'); return { id: new DataView(b.buffer, b.byteOffset, b.byteLength).getBigUint64(0, false), type: b[9] as Kind, payload: b.subarray(HEADER) }; }
export function json(payload: Uint8Array): any { if (payload.length > META)
    throw new Error('META_TOO_LARGE'); return JSON.parse(decoder.decode(payload)); }
export class Numbers {
    private last = 0n;
    next() { const now = BigInt(Date.now()) * 1000n; this.last = now > this.last ? now : this.last + 1n; return this.last; }
}
const hop = ['proxy-connection', 'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer', 'transfer-encoding', 'upgrade'];
export function cleanHeaders(input: Headers | [
    string,
    string
][], request = false): Headers {
    if (Array.isArray(input) && (input.length > 128 || input.some(p => !Array.isArray(p) || p.length !== 2 || p.some(x => typeof x !== 'string'))))
        throw new Error('BAD_HEADERS');
    const h = new Headers(input);
    if (h.has('content-encoding') && h.get('content-encoding')!.trim().toLowerCase() !== 'identity')
        throw new Error('UNSUPPORTED_CONTENT_ENCODING');
    h.delete('content-encoding');
    h.delete('accept-encoding');
    h.delete('accept-transfer-encoding');
    const vary = h.get('vary');
    if (vary) {
        const fields = vary.split(',').map(x => x.trim()).filter(x => x.toLowerCase() !== 'accept-encoding');
        if (fields.length)
            h.set('vary', fields.join(', '));
        else
            h.delete('vary');
    }
    let size = 0;
    h.forEach((v, k) => size += k.length + v.length);
    if (size > META)
        throw new Error('HEADERS_TOO_LARGE');
    const extra = (h.get('connection') ?? '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
    for (const k of [...hop, ...extra])
        h.delete(k);
    if (!request) {
        h.delete('set-cookie');
        h.delete('clear-site-data');
    }
    if (request) {
        h.delete('authorization');
        h.delete('cookie');
        h.delete('host');
        h.delete('x-relay-internal-user');
        h.delete('x-relay-internal-exp');
    }
    return h;
}
export function prefixMatch(path: string, prefix: string) { return path === prefix || path.startsWith(prefix + '/'); }
export interface EnvConfig {
    SIGNING_SECRET: string;
    FORWARD_PREFIX?: string;
    WS_ENDPOINT?: string;
    ALLOWED_ORIGINS?: string;
    REQUEST_TIMEOUT_MS?: string;
    IDLE_TIMEOUT_MS?: string;
    TOTAL_TIMEOUT_MS?: string;
    STALL_TIMEOUT_MS?: string;
    MAX_PENDING?: string;
    MAX_USERS?: string;
    MAX_BODY_BYTES?: string;
}
export function settings(e: EnvConfig) { const prefix = e.FORWARD_PREFIX ?? '/api', ws = e.WS_ENDPOINT ?? '/rpc'; if (!/^\/[A-Za-z0-9/_-]+$/.test(prefix) || prefix.endsWith('/') || !/^\/[A-Za-z0-9/_-]+$/.test(ws) || ws.endsWith('/') || prefixMatch(ws, prefix) || prefixMatch(prefix, ws))
    throw new Error('INVALID_ROUTE_CONFIG'); const n = (v: string | undefined, d: number, max: number) => { const x = v === undefined ? d : Number(v); if (!Number.isSafeInteger(x) || x < 1 || x > max)
    throw new Error('INVALID_LIMIT'); return x; }; return { prefix, ws, start: n(e.REQUEST_TIMEOUT_MS, 3600000, 2147483647), idle: n(e.IDLE_TIMEOUT_MS, 3600000, 2147483647), total: n(e.TOTAL_TIMEOUT_MS, 86400000, 2147483647), stall: n(e.STALL_TIMEOUT_MS, 3600000, 2147483647), maxPending: n(e.MAX_PENDING, 32, 256), maxUsers: n(e.MAX_USERS, 64, 1024), maxBody: n(e.MAX_BODY_BYTES, 256 * 1024 * 1024, 2 ** 32) }; }
export function originAllowed(req: Request, e: EnvConfig) { const origin = req.headers.get('origin'); if (!origin)
    return true; return origin === new URL(req.url).origin || (e.ALLOWED_ORIGINS ?? '').split(',').includes(origin); }
export function failure(status: number, code: string) { return new Response(JSON.stringify({ error: code }), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }); }
