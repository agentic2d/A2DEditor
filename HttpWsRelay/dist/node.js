import { launch } from './launch.js';
import { editorStatic } from './editor-static.js';
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { Readable } from 'node:stream';
import { Auth } from './auth.js';
import { Relay } from './relay.js';
import { settings, originAllowed, prefixMatch, failure, frame, parse, json, Kind, CHUNK, HEADER } from './protocol.js';
const env = process.env, config = settings(env), auth = new Auth(env.SIGNING_SECRET);
const host = process.env.HOST ?? '127.0.0.1', port = Number(process.env.PORT ?? 8798);
const sessions = new Map();
const wss = new WebSocketServer({ noServer: true, maxPayload: CHUNK + HEADER, perMessageDeflate: false });
const server = createServer(async (req, res) => {
    const abort = new AbortController();
    req.on('aborted', () => abort.abort());
    res.on('close', () => {
        if (!res.writableFinished)
            abort.abort();
    });
    try {
        const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
        const headers = new Headers();
        for (let i = 0; i < req.rawHeaders.length; i += 2)
            headers.append(req.rawHeaders[i], req.rawHeaders[i + 1]);
        const request = new Request(url, { method: req.method, headers, body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Readable.toWeb(req), signal: abort.signal, duplex: 'half' });
        let response;
        if (!originAllowed(request, env))
            response = failure(403, 'ORIGIN_REJECTED');
        else if (url.pathname === config.prefix + '/launch')
            response = await launch(request, env);
        else if (prefixMatch(url.pathname, config.prefix)) {
            let claims;
            try {
                claims = await auth.verify(headers.get('authorization'));
            }
            catch {
                response = failure(401, 'UNAUTHORIZED');
                await write(response);
                return;
            }
            if ([...sessions.values()].reduce((n, s) => n + s.relay.count, 0) >= config.maxPending) {
                await write(failure(503, 'INSTANCE_CAPACITY'));
                return;
            }
            const s = sessions.get(claims.sub);
            response = s ? await s.relay.handle(request) : failure(502, 'NO_ROUTE_TO_HOST');
        }
        else if (url.pathname === config.ws)
            response = failure(426, 'WEBSOCKET_REQUIRED');
        else if (url.pathname === '/relay-config.json')
            response = Response.json({ wsEndpoint: config.ws, forwardPrefix: config.prefix });
        else if (!['GET', 'HEAD'].includes(req.method ?? ''))
            response = failure(405, 'METHOD_NOT_ALLOWED');
        else
            response = await editorStatic(request);
        await write(response);
        async function write(r) {
            res.writeHead(r.status, Object.fromEntries(r.headers));
            if (!r.body) {
                res.end();
                return;
            }
            const reader = r.body.getReader();
            try {
                while (!abort.signal.aborted) {
                    const { value, done } = await reader.read();
                    if (done) {
                        res.end();
                        return;
                    }
                    if (!res.write(value))
                        await new Promise(resolve => { const done = () => { res.off('drain', done); res.off('close', done); resolve(); }; res.once('drain', done); res.once('close', done); });
                }
            }
            finally {
                await reader.cancel().catch(() => { });
            }
        }
    }
    catch {
        if (!res.headersSent)
            res.writeHead(502);
        res.destroy();
    }
});
server.requestTimeout = config.total;
server.headersTimeout = 60000;
server.timeout = 0;
server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers))
        if (v)
            headers.set(k, Array.isArray(v) ? v.join(',') : v);
    if (url.pathname !== config.ws || !originAllowed(new Request(url, { headers }), env) || wss.clients.size >= config.maxUsers * 2) {
        socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        return;
    }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws));
});
wss.on('connection', ws => {
    let user, busy = false;
    const timer = setTimeout(() => ws.close(1008, 'HANDSHAKE_TIMEOUT'), 30000);
    ws.on('message', async (data, binary) => {
        try {
            if (!binary)
                throw new Error('BINARY_REQUIRED');
            const bytes = new Uint8Array(data);
            if (user) {
                const s = sessions.get(user);
                if (s?.ws !== ws)
                    throw new Error('STALE_CONNECTION');
                s.relay.receive(bytes);
                return;
            }
            if (busy)
                throw new Error('HANDSHAKE_IN_PROGRESS');
            busy = true;
            const f = parse(bytes);
            if (f.id !== 0n || f.type !== Kind.CONTROL)
                throw new Error('AUTH_REQUIRED');
            const m = json(f.payload);
            let claims, authorization;
            if (m.type === 'new_user') {
                const result = await auth.issue();
                claims = result.claims;
                authorization = result.authorization;
            }
            else if (m.type === 'restore') {
                authorization = m.authorization;
                claims = await auth.verify(authorization);
            }
            else
                throw new Error('BAD_CONTROL');
            if (sessions.has(claims.sub))
                throw new Error('SESSION_IN_USE');
            if (sessions.size >= config.maxUsers)
                throw new Error('SESSION_LIMIT');
            user = claims.sub;
            const relay = new Relay({ send: b => ws.send(b), close: (c, r) => ws.close(c, r), buffered: () => ws.bufferedAmount }, env);
            sessions.set(user, { ws, relay });
            clearTimeout(timer);
            ws.send(frame(0n, Kind.CONTROL, { type: m.type === 'new_user' ? 'user_created' : 'ready', uuid: user, authorization }));
        }
        catch (e) {
            ws.send(frame(0n, Kind.CONTROL, { type: 'error', error: e instanceof Error ? e.message : 'BAD_MESSAGE' }));
            ws.close(1008, 'REJECTED');
        }
    });
    ws.on('close', () => {
        clearTimeout(timer);
        if (user && sessions.get(user)?.ws === ws) {
            sessions.get(user).relay.close();
            sessions.delete(user);
        }
    });
    ws.on('error', () => ws.close());
});
server.listen(port, host, () => console.error(`Relay listening at http://${host}:${port} (no files written)`));
for (const signal of ['SIGTERM', 'SIGINT'])
    process.on(signal, () => {
        for (const s of sessions.values()) {
            s.relay.close();
            s.ws.close(1001, 'SHUTDOWN');
        }
        server.close();
        setTimeout(() => process.exit(), 100).unref();
    });
for (const signal of ['SIGTERM', 'SIGINT'])
    process.once(signal, () => {
        for (const { relay } of sessions.values())
            relay.close();
        for (const ws of wss.clients)
            ws.terminate();
        server.close(() => process.exit(0));
        server.closeAllConnections();
    });
