# Vite Funnel example

This is a minimal Vite app configured with the plugin from `../src/index.ts`.

```sh
npm install
npm run dev
```

To expose the dev server publicly, install and log in to the Tailscale CLI and
enable Funnel in your tailnet policy. Without those prerequisites, the app is
still available on the local Vite server.
