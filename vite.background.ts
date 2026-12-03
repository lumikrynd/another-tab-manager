import { defineConfig } from 'vite'
import { sharedConfig } from './vite.shared.ts'

export default defineConfig({
  ...sharedConfig,
  build: {
    ...sharedConfig.build,
    lib: {
      entry: ['background.ts'],
      name: "background"
    },
  },
})
