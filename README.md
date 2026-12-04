# vite-plugin-funnel

Expose your Vite dev server to the internet with [Tailscale Funnel](https://tailscale.com/kb/1223/funnel). Useful for development of Oauth applications and webhooks, if you're already using Tailscale.

Requires the `tailscale` CLI ( verison 1.52+ ), a logged-in tailscale node, and [Funnel enabled in your tailnet policy](https://tailscale.com/docs/features/tailscale-funnel)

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
  plugins: [
    mode === 'funnel' && funnel()
  ],
}))
```

Options: 

* `bin`: path to the tailscale cli
* `onReady(url)`: a callback function called when the external url is known.

The plugin automagically adds your node's DNS name to `server.allowedHosts` and turns the funnel off on exit.
