import { defineConfig } from 'vite'
import funnel from '../src/index.ts'

export default defineConfig(({ mode }) => ({
  server: {
    port: 3000,
  },
  plugins: [
    // if mode === 'funnel', then run the funnel plugin
    mode === 'funnel' && funnel()
  ],
}))
