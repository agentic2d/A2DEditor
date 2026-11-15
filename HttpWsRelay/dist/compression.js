import { createGunzip, createInflate, createBrotliDecompress } from 'node:zlib';
import { Readable } from 'node:stream';
export function decodeRequest(request) {
    const codings = (request.headers.get('content-encoding') ?? 'identity').split(',').map(x => x.trim().toLowerCase());
    if (codings.some(x => !['identity', 'gzip', 'x-gzip', 'deflate', 'br'].includes(x)))
        throw new Error('UNSUPPORTED_CONTENT_ENCODING');
    if (codings.every(x => x === 'identity'))
        return request;
    let body = request.body;
    if (!body)
        throw new Error('INVALID_COMPRESSED_BODY');
    const original = body;
    let output;
    body = new ReadableStream({
        async pull(controller) {
            try {
                if (!output) {
                    let decoded = original;
                    for (const coding of [...codings].reverse()) {
                        if (coding === 'identity')
                            continue;
                        const decoder = coding === 'gzip' || coding === 'x-gzip' ? createGunzip() : coding === 'deflate' ? createInflate() : createBrotliDecompress();
                        const source = Readable.fromWeb(decoded);
                        source.on('error', error => decoder.destroy(error));
                        decoder.on('close', () => source.destroy());
                        decoded = Readable.toWeb(source.pipe(decoder), { strategy: { highWaterMark: 65536, size: chunk => chunk.byteLength } });
                    }
                    output = decoded.getReader();
                }
                const next = await output.read();
                if (next.done)
                    controller.close();
                else
                    controller.enqueue(next.value);
            }
            catch (error) {
                controller.error(error);
            }
        },
        cancel(reason) { return output ? output.cancel(reason) : original.cancel(reason); },
    }, { highWaterMark: 0 });
    const headers = new Headers(request.headers);
    headers.delete('content-encoding');
    headers.delete('content-length');
    headers.delete('content-md5');
    headers.delete('content-digest');
    return new Request(request.url, { method: request.method, headers, body, signal: request.signal, duplex: 'half' });
}
