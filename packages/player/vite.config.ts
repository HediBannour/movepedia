import path from 'node:path'
import { defineConfig } from 'vite'

/** One file for any website: the element, the player and three.js. */
export default defineConfig({
  root: import.meta.dirname,
  publicDir: false,
  build: {
    target: ['es2022', 'safari15.4', 'ios15.4'],
    outDir: 'dist',
    lib: { entry: path.resolve(import.meta.dirname, 'src/element.ts'), formats: ['es'], fileName: () => 'movepedia.js' },
  },
})
