export interface RelayConfiguration {
    wsEndpoint: string;
    forwardPrefix: string;
    relay?: string;
}
export function parseRelayConfiguration(value: unknown): RelayConfiguration {
    if (typeof value !== 'object' || !value || Array.isArray(value))
        throw new Error('INVALID_RELAY_CONFIGURATION');
    const record = value as Record<string, unknown>;
    const { wsEndpoint, forwardPrefix, relay } = record;
    if (typeof wsEndpoint !== 'string' || typeof forwardPrefix !== 'string')
        throw new Error('INVALID_RELAY_CONFIGURATION');
    if (relay !== undefined && typeof relay !== 'string')
        throw new Error('INVALID_RELAY_CONFIGURATION');
    return relay === undefined ? { wsEndpoint, forwardPrefix } : { wsEndpoint, forwardPrefix, relay };
}
export function relayConfigUrl(base: URL, document: URL): URL {
    return base.origin === document.origin
        ? new URL('./relay-config.json', document)
        : new URL('/relay-config.json', base);
}
export function resolveRelayBase(base: URL, config: RelayConfiguration): URL {
    if (config.relay === undefined)
        return base;
    let relay: URL;
    try {
        relay = new URL(config.relay);
    }
    catch {
        throw new Error('INVALID_RELAY_CONFIGURATION');
    }
    if (!['http:', 'https:'].includes(relay.protocol) ||
        relay.username ||
        relay.password ||
        relay.pathname !== '/' ||
        relay.search ||
        relay.hash)
        throw new Error('INVALID_RELAY_CONFIGURATION');
    return relay;
}
