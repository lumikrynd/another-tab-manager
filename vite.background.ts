import { defineConfig } from 'vite'

export default defineConfig({
  root: "src",
  build: {
    lib: {
      entry: ['background.ts'],
      name: "background"
    },
    outDir: '../dist',
  },
  mode: 'production'
})
