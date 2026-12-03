import { defineConfig } from 'vite'
import { sharedConfig } from './vite.shared.ts'

export default defineConfig({
  ...sharedConfig,
  input: ['sidebar/panel.html'],
})
