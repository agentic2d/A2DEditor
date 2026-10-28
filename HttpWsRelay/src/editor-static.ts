import { readFile, realpath } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
export async function editorStatic(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/editor')
        return Response.redirect(new URL('/editor/', url), 308);
    if (!['GET', 'HEAD'].includes(request.method))
        return new Response('Method not allowed', { status: 405 });
    const root = resolve(fileURLToPath(new URL('../../dist/', import.meta.url)));
    try {
        const relative = decodeURIComponent(url.pathname.slice('/editor/'.length)) || 'index.html';
        const path = resolve(root, relative);
        if (!path.startsWith(root + sep))
            return new Response('Forbidden', { status: 403 });
        const physical = await realpath(path);
        if (!physical.startsWith(await realpath(root) + sep))
            return new Response('Forbidden', { status: 403 });
        const body = await readFile(physical);
        const mime: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.svg': 'image/svg+xml' };
        return new Response(request.method === 'HEAD' ? null : body, { headers: { 'content-type': mime[extname(path)] ?? 'application/octet-stream', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' } });
    }
    catch {
        return new Response('Editor build not found. Build the editor first.', { status: 404 });
    }
}
