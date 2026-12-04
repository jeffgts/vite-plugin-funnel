# vite-plugin-funnel

Expose your Vite dev server to the internet with [Tailscale Funnel](https://tailscale.com/kb/1223/funnel).

Requires the `tailscale` CLI, a logged-in node, and Funnel enabled in your tailnet policy.

Add a tunnel-specific script to `package.json`:

```json
{ 
  "scripts": {
    "dev:funnel": "vite --mode funnel",
  }
}
```


Adjust your vite config to react to the 'mode' parameter:

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import funnel from '../src/index.ts'

export default defineConfig(({mode}) => ({
  server: {
    port: 3000,
  },
  plugins: [
    mode === 'funnel' && funnel()
  ],
}))
```

Options: 

* `bin`: path to the tailscale cli
* `onReady(url)`: a callback function called when the external url is known.

The plugin automagically adds your node's DNS name to `server.allowedHosts` and turns the funnel off on exit.
