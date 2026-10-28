export function createAppVersion(readStamp: () => unknown): {
    readonly value: string;
} {
    let cached: string | undefined;
    return {
        get value(): string {
            if (cached === undefined) {
                cached = 'dev';
                try {
                    const stamp = readStamp();
                    if (typeof stamp === 'string' && stamp.trim() !== '' && !stamp.startsWith('${')) {
                        cached = stamp;
                    }
                }
                catch {
                }
            }
            return cached;
        },
    };
}
declare const __APP_VERSION__: string | undefined;
export const AppVersion = createAppVersion(() => typeof __APP_VERSION__ === 'undefined' ? undefined : __APP_VERSION__);
