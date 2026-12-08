import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One HTML file with CSS, JS, and fonts inlined. No service worker:
// installability needs the multi-file dist, where sw.js is its own URL.
export default defineConfig({
  base: './',
  resolve: {
    alias: {
      'virtual:pwa-register': path.resolve('src/pwa-stub.ts'),
    },
  },
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: 'dist-single',
    assetsInlineLimit: 100_000_000,
    emptyOutDir: true,
  },
})
