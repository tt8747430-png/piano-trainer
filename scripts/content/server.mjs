import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

export const root = fileURLToPath(new URL('../..', import.meta.url))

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
    plugins: [noSnapshot],
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: { '@': `${root}src` } },
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
  })

export const appServer = () =>
  createServer({
    root,
    mode: 'test',
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
  })
