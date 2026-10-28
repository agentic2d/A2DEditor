import { DurableObject } from 'cloudflare:workers';
import { Auth } from './auth.js';
import { Relay } from './relay.js';
import { Kind, frame, parse, json, failure, originAllowed, prefixMatch, settings, type EnvConfig } from './protocol.js';
interface Env extends EnvConfig {
    RELAYS: DurableObjectNamespace;
    ASSETS: Fetcher;
}
export class RelaySession extends DurableObject<Env> {
    private relay?: Relay;
    private socket?: WebSocket;
    private auth: Auth;
    private handshakes = new Set<WebSocket>();
    private handshakeTimers = new Map<WebSocket, ReturnType<typeof setTimeout>>();
    constructor(ctx: DurableObjectState, env: Env) { super(ctx, env); this.auth = new Auth(env.SIGNING_SECRET); for (const ws of ctx.getWebSockets()) {
        const a = ws.deserializeAttachment();
        if (a?.authenticated && a.exp * 1000 > Date.now()) {
            this.socket = ws;
            this.relay = this.makeRelay(ws);
        }
        else
            ws.close(1008, 'EXPIRED');
    } }
    private makeRelay(ws: WebSocket) { return new Relay({ send: b => ws.send(b), close: (c, r) => ws.close(c, r), buffered: () => 0 }, this.env); }
    async fetch(request: Request): Promise<Response> {
        const url = new URL(request.url);
        if (request.headers.get('upgrade')?.toLowerCase() === 'websocket') {
            if (this.ctx.getWebSockets().length >= 4)
                return failure(429, 'CONNECTION_LIMIT');
            const pair = new WebSocketPair();
            const [client, server] = Object.values(pair);
            const binding = url.searchParams.get('session');
            server.serializeAttachment({ binding, created: Date.now(), authenticated: false });
            this.handshakeTimers.set(server, setTimeout(() => { this.handshakeTimers.delete(server); if (!server.deserializeAttachment()?.authenticated)
                try {
                    server.close(1008, 'HANDSHAKE_TIMEOUT');
                }
                catch { } }, 30000));
            this.ctx.acceptWebSocket(server, binding ? ['pending'] : ['bootstrap']);
            return new Response(null, { status: 101, webSocket: client });
        }
        let claims;
        try {
            claims = await this.auth.verify(request.headers.get('authorization'));
        }
        catch {
            return failure(401, 'UNAUTHORIZED');
        }
        if (!this.socket || !this.relay)
            return failure(502, 'NO_ROUTE_TO_HOST');
        const a = this.socket.deserializeAttachment();
        if (a.uuid !== claims.sub || a.exp * 1000 <= Date.now()) {
            this.socket.close(1008, 'EXPIRED');
            this.relay.close();
            this.socket = undefined;
            return failure(502, 'NO_ROUTE_TO_HOST');
        }
        return this.relay.handle(request);
    }
    async webSocketMessage(ws: WebSocket, data: string | ArrayBuffer) {
        try {
            if (typeof data === 'string')
                throw new Error('BINARY_REQUIRED');
            const f = parse(data), a = ws.deserializeAttachment();
            if (a.authenticated) {
                if (ws !== this.socket)
                    throw new Error('STALE_CONNECTION');
                if (a.exp * 1000 <= Date.now()) {
                    this.webSocketClose(ws);
                    throw new Error('EXPIRED');
                }
                this.relay!.receive(data);
                return;
            }
            if (this.handshakes.has(ws))
                throw new Error('HANDSHAKE_IN_PROGRESS');
            this.handshakes.add(ws);
            if (Date.now() - a.created > 30000)
                throw new Error('HANDSHAKE_TIMEOUT');
            if (f.id !== 0n || f.type !== Kind.CONTROL)
                throw new Error('AUTH_REQUIRED');
            const message = json(f.payload);
            let claims, authorization;
            if (message.type === 'new_user' && !a.binding) {
                const issued = await this.auth.issue(message.expiresInSeconds);
                claims = issued.claims;
                authorization = issued.authorization;
            }
            else if (message.type === 'restore') {
                authorization = message.authorization;
                claims = await this.auth.verify(authorization);
            }
            else
                throw new Error('BAD_CONTROL');
            if (!a.binding) {
                ws.send(frame(0n, Kind.CONTROL, { type: message.type === 'new_user' ? 'user_created' : 'redirect', uuid: claims.sub, authorization, expiresAt: claims.exp, session: claims.sub }));
                ws.close(1000, 'CONNECT_SESSION');
                return;
            }
            if (a.binding !== claims.sub)
                throw new Error('SESSION_MISMATCH');
            if (this.socket && this.socket !== ws)
                throw new Error('SESSION_IN_USE');
            ws.serializeAttachment({ binding: a.binding, uuid: claims.sub, exp: claims.exp, authenticated: true, generation: crypto.randomUUID() });
            clearTimeout(this.handshakeTimers.get(ws));
            this.handshakeTimers.delete(ws);
            this.socket = ws;
            this.relay = this.makeRelay(ws);
            ws.send(frame(0n, Kind.CONTROL, { type: 'ready', uuid: claims.sub, expiresAt: claims.exp }));
        }
        catch (e) {
            try {
                ws.send(frame(0n, Kind.CONTROL, { type: 'error', error: e instanceof Error ? e.message : 'BAD_MESSAGE' }));
                ws.close(1008, 'REJECTED');
            }
            catch { }
        }
        finally {
            this.handshakes.delete(ws);
        }
    }
    webSocketClose(ws: WebSocket) { clearTimeout(this.handshakeTimers.get(ws)); this.handshakeTimers.delete(ws); if (ws === this.socket) {
        this.relay?.close();
        this.relay = undefined;
        this.socket = undefined;
    } }
    webSocketError(ws: WebSocket) { this.webSocketClose(ws); try {
        ws.close(1011, 'WS_ERROR');
    }
    catch { } }
}
export default { async fetch(request: Request, env: Env): Promise<Response> {
        try {
            const c = settings(env), u = new URL(request.url);
            new Auth(env.SIGNING_SECRET);
            if (!originAllowed(request, env))
                return failure(403, 'ORIGIN_REJECTED');
            if (u.pathname === c.ws) {
                if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket')
                    return failure(426, 'WEBSOCKET_REQUIRED');
                const id = u.searchParams.get('session');
                if (id && !/^[a-f0-9-]{36}$/.test(id))
                    return failure(400, 'INVALID_SESSION');
                const target = id ? env.RELAYS.idFromName(id) : env.RELAYS.newUniqueId();
                return env.RELAYS.get(target).fetch(request);
            }
            if (prefixMatch(u.pathname, c.prefix)) {
                try {
                    const claims = await new Auth(env.SIGNING_SECRET).verify(request.headers.get('authorization'));
                    return env.RELAYS.get(env.RELAYS.idFromName(claims.sub)).fetch(request);
                }
                catch {
                    return failure(401, 'UNAUTHORIZED');
                }
            }
            if (u.pathname === '/relay-config.json')
                return Response.json({ wsEndpoint: c.ws, forwardPrefix: c.prefix }, { headers: { 'cache-control': 'no-store' } });
            if (request.method !== 'GET' && request.method !== 'HEAD')
                return failure(405, 'METHOD_NOT_ALLOWED');
            return env.ASSETS.fetch(request);
        }
        catch {
            return failure(500, 'SERVER_CONFIG_ERROR');
        }
    } };
