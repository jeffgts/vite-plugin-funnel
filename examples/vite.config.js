import { defineConfig } from 'vite'
import funnel from '../src/index.ts'

export default defineConfig({
  plugins: [funnel()],
})
