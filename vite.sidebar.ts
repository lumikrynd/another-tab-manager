import { defineConfig } from 'vite'

export default defineConfig({
  root: "src",
  input: ['sidebar/panel.html'],
  build: {
    outDir: '../dist',
  },
  mode: 'production'
})
