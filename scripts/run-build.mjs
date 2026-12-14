import { build } from 'vite';
import react from '@vitejs/plugin-react';

await build({ configFile: false, plugins: [react()], base: '/', build: { outDir: 'dist', emptyOutDir: true, manifest: true } });
await import('./prerender.mjs');
