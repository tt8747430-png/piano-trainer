import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

export const root = fileURLToPath(new URL('../..', import.meta.url))

const SNAPSHOT_MODULE = 'virtual:content-snapshot'
const LESSON_TEXTS_MODULE = 'virtual:lesson-texts'
export const SNAPSHOT_FILE = 'src/shared/api/content/snapshot.json'
const SNAPSHOT_FIXTURE = 'src/shared/api/content/testing/snapshot.ts'

const snapshot = (from) => ({
  name: 'content-snapshot',
  resolveId: (id) =>
    id === LESSON_TEXTS_MODULE
      ? `\0${LESSON_TEXTS_MODULE}`
      : id !== SNAPSHOT_MODULE
        ? undefined
        : from === 'fixture'
          ? `${root}${SNAPSHOT_FIXTURE}`
          : `\0${SNAPSHOT_MODULE}`,
  load(id) {
    if (id === `\0${LESSON_TEXTS_MODULE}`) return 'export default []'
    if (id !== `\0${SNAPSHOT_MODULE}`) return undefined
    if (from !== 'pulled') return 'export default []'
    return `export default JSON.parse(${JSON.stringify(readFileSync(`${root}${SNAPSHOT_FILE}`, 'utf8'))})`
  },
})

export const contentServer = (from = 'none') =>
  createServer({
    root,
    configFile: false,
    define: { __APP_BUILD__: JSON.stringify('content'), __APP_VERSION__: JSON.stringify('0.0.0') },
    plugins: [snapshot(from)],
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
