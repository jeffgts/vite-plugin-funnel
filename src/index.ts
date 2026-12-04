import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import type { Plugin } from 'vite'
const httpsPort = 443
const cleanup = true

const run = promisify(execFile)

export interface FunnelOptions {
  /** Path to the tailscale CLI. Default: "tailscale" */
  bin?: string
  /** Called once the public URL is known. */
  onReady?: (url: string) => void
}

export default function funnel(options: FunnelOptions = {}): Plugin {
  const { bin = 'tailscale', onReady } = options
  let active = false

  const ts = (...args: string[]) => run(bin, args)

  async function hostname(): Promise<string> {
    const { stdout } = await ts('status', '--json', '--peers=false')
    const name: string | undefined = JSON.parse(stdout)?.Self?.DNSName
    if (!name) throw new Error('Could not determine this node\'s tailnet DNS name. Is Tailscale logged in?')
    return name.replace(/\.$/, '')
  }

  async function stop() {
    if (!active) return
    active = false
    await ts('funnel', `--https=${httpsPort}`, 'off').catch(() => {})
  }

  return {
    name: 'vite-plugin-funnel',
    apply: 'serve',

    async config() {
      // Let Vite accept requests for the funnel hostname.
      try {
        const host = await hostname()
        return { server: { allowedHosts: [host] } }
      } catch {
        return undefined
      }
    },

    configureServer(server) {

      // console.log(server)
      // Quirk: Tailscale Funnel doesn't like 'localhost', so we use the loopback ip
      server.config.server.host = '127.0.0.1' 

      server.httpServer?.once('listening', async () => {
        const addr = server.httpServer!.address()
        if (!addr || typeof addr === 'string') return
        const https = !!server.config.server.https
        const target = `${https ? 'https+insecure' : 'http'}://127.0.0.1:${addr.port}`
        try {
          await ts('funnel', '--bg', `--https=${httpsPort}`, target)
          active = true
          const host = await hostname()
          const url = `https://${host}${httpsPort === 443 ? '' : `:${httpsPort}`}`
          server.config.logger.info(`  ➜  Funnel: ${url}`)
          onReady?.(url)
        } catch (e) {
          const err = e as { stderr?: string; message: string }
          server.config.logger.error(`[funnel] failed to start: ${err.stderr || err.message}`)
        }
      })

      if (cleanup) {
        server.httpServer?.once('close', () => void stop())
        for (const sig of ['SIGINT', 'SIGTERM'] as const) {
          process.once(sig, () => {
            void stop().finally(() => process.exit())
          })
        }
      }
    },
  }
}
