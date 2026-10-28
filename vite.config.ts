import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
export default defineConfig({
    base: './',
    define: { __APP_VERSION__: JSON.stringify(version ?? null) },
    root: 'apps/editor',
    server: {
        watch: { usePolling: true, interval: 500 },
        port: 5173,
        strictPort: true,
        fs: { allow: ['../..'] },
    },
    build: { outDir: '../../dist', emptyOutDir: true },
});
