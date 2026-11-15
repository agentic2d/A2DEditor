import { Auth } from './auth.js';
import { settings, type EnvConfig } from './protocol.js';
export async function launch(request: Request, env: EnvConfig): Promise<Response> {
    const headers = { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' };
    if (request.method !== 'POST')
        return Response.json({ error: 'METHOD_NOT_ALLOWED' }, { status: 405, headers: { ...headers, allow: 'POST' } });
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin)
        return Response.json({ error: 'ORIGIN_REJECTED' }, { status: 403, headers });
    let body: unknown = {};
    try {
        let text = '';
        if (request.body) {
            const reader = request.body.getReader();
            const decoder = new TextDecoder();
            for (;;) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                if (value.byteLength + text.length > 1024) {
                    await reader.cancel();
                    throw Error();
                }
                text += decoder.decode(value, { stream: true });
            }
            text += decoder.decode();
        }
        if (text.length > 1024)
            throw Error();
        body = text ? JSON.parse(text) : {};
        if (!body || typeof body !== 'object' || Array.isArray(body))
            throw Error();
    }
    catch {
        return Response.json({ error: 'INVALID_REQUEST' }, { status: 400, headers });
    }
    const c = settings(env), issued = await new Auth(env.SIGNING_SECRET).issue();
    const base = new URL(request.url), editor = new URL('/', base);
    editor.hash = new URLSearchParams({ uuid: issued.claims.sub, Authorization: issued.authorization, relay: base.origin }).toString();
    return Response.json({ url: editor.href, uuid: issued.claims.sub, authorization: issued.authorization, mcpEndpoint: new URL(c.prefix + '/mcp', base).href, headers: { Authorization: issued.authorization }, wsEndpoint: new URL(c.ws, base).href.replace(/^http/, 'ws') }, { status: 201, headers });
}
