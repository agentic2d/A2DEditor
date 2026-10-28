declare const __APP_VERSION__: string | undefined;
let cached: string | undefined;
export function buildVersion(): string {
    if (cached === undefined) {
        cached = 'dev';
        try {
            const value = typeof __APP_VERSION__ === 'undefined' ? undefined : __APP_VERSION__;
            if (typeof value === 'string' && value.trim() !== '' && !value.startsWith('${'))
                cached = value;
        }
        catch {
        }
    }
    return cached;
}
