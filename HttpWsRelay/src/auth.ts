const enc = new TextEncoder();
function b64(b: Uint8Array) { let s = ''; for (const x of b)
    s += String.fromCharCode(x); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''); }
function unb64(s: string) { if (!/^[\w-]+$/.test(s))
    throw new Error('TOKEN'); return Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0)); }
export interface Claims {
    v: 1;
    iss: 'http-ws-relay';
    aud: 'relay';
    sub: string;
    iat: number;
    jti: string;
}
export class Auth {
    private key: Promise<CryptoKey>;
    constructor(secret: string) { if (!secret || enc.encode(secret).length < 32)
        throw new Error('SIGNING_SECRET must be at least 32 bytes'); this.key = crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']); }
    async issue() { const claims: Claims = { v: 1, iss: 'http-ws-relay', aud: 'relay', sub: crypto.randomUUID(), iat: Math.floor(Date.now() / 1000), jti: crypto.randomUUID() }; const content = b64(enc.encode(JSON.stringify(claims))), signature = b64(new Uint8Array(await crypto.subtle.sign('HMAC', await this.key, enc.encode('v1.' + content)))); return { claims, authorization: `Bearer v1.${content}.${signature}` }; }
    async verify(header: string | null): Promise<Claims> { if (!header || header.length > 2048 || !header.startsWith('Bearer v1.'))
        throw new Error('UNAUTHORIZED'); const parts = header.slice(7).split('.'); if (parts.length !== 3 || !await crypto.subtle.verify('HMAC', await this.key, unb64(parts[2]), enc.encode('v1.' + parts[1])))
        throw new Error('UNAUTHORIZED'); const c = JSON.parse(new TextDecoder().decode(unb64(parts[1]))) as Claims; if (c.v !== 1 || c.iss !== 'http-ws-relay' || c.aud !== 'relay' || !/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.test(c.sub) || !Number.isSafeInteger(c.iat) || typeof c.jti !== 'string')
        throw new Error('UNAUTHORIZED'); return c; }
}
