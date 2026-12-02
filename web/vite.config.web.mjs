import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..');
const pkg = JSON.parse(readFileSync(resolve(repo, 'package.json'), 'utf-8'));

export default defineConfig({
  root: here,
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version + '-web') },
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^monaco-editor.*$/, replacement: resolve(here, 'stubs/monaco-core.ts') },
      { find: '@monaco-editor/react', replacement: resolve(here, 'stubs/monaco-react.tsx') },
      { find: '@brand', replacement: resolve(repo, 'docs') },
      { find: '@shared', replacement: resolve(repo, 'src/shared') },
      { find: '@', replacement: resolve(repo, 'src/renderer/src') }
    ]
  },
  build: {
    outDir: resolve(here, 'dist'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 8000,
    rollupOptions: { input: resolve(here, 'index.html') }
  }
});
