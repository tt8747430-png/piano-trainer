import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

export const root = fileURLToPath(new URL('..', import.meta.url))

const SNAPSHOT_MODULE = 'virtual:content-snapshot'
const noSnapshot = {
  name: 'no-snapshot',
  resolveId: (id) => (id === SNAPSHOT_MODULE ? `\0${SNAPSHOT_MODULE}` : undefined),
  load: (id) => (id === `\0${SNAPSHOT_MODULE}` ? 'export default []' : undefined),
}

export const contentServer = () =>
  createServer({
    root,
    configFile: false,
    define: { __APP_BUILD__: JSON.stringify('content'), __APP_VERSION__: JSON.stringify('0.0.0') },
    plugins: [noSnapshot],
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: { '@': `${root}src` } },
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
  })
