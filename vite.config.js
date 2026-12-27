import { defineConfig } from 'vite';
// one build works on GitHub Pages (/runo-drive/) and at the root of the Cloudflare address: every path is relative
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 2200 }, server: { host: '127.0.0.1', port: 5431, strictPort: true } });
