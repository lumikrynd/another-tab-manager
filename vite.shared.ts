import { UserConfig } from 'vite'

export const sharedConfig: UserConfig = {
  root: "src",
  mode: 'production',
  build: {
    outDir: '../dist',
  },
}
