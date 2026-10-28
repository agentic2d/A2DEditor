export interface RelayCredentials {
    authorization: string;
    uuid: string;
    session?: string;
    type: string;
}
export interface RelayRequest {
    id: bigint;
    metadata: {
        method: string;
        relativePath: string;
        rawQuery: string;
        headers: [
            string,
            string
        ][];
    };
    body: ReadableStream<Uint8Array>;
    signal: AbortSignal;
}
export interface RendererConnection {
    authorization: string;
    uuid: string;
    close(): void;
    active(): number;
}
export function connectRenderer(options: {
    url: string;
    authorization?: string;
    handler: (request: RelayRequest) => Promise<Response>;
    onCredentials?: (credentials: RelayCredentials) => void;
    onClose?: () => void;
}): Promise<RendererConnection>;
