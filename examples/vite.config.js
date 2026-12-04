import { defineConfig } from 'vite'
import funnel from '../src/index.ts'

export default defineConfig(({ mode }) => ({
  plugins: [
    // if mode === 'funnel', then run the funnel plugin
    mode === 'funnel' && funnel({
      onReady: (url) => {
        console.log(`\n😎 Whooo 😎 Your funnel is ready at ${url}`)
      },
    })
  ],
}))
