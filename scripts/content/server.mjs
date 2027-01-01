import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import {
  CONTENT_SNAPSHOT_FILE,
  CONTENT_SNAPSHOT_FIXTURE,
  CONTENT_SNAPSHOT_MODULE,
  LESSON_TEXTS_MODULE,
} from '../../src/shared/api/content/snapshot-file.ts'

export const root = fileURLToPath(new URL('../..', import.meta.url))

const snapshot = (from) => ({
  name: 'content-snapshot',
  resolveId: (id) =>
    id === LESSON_TEXTS_MODULE
      ? `\0${LESSON_TEXTS_MODULE}`
      : id !== CONTENT_SNAPSHOT_MODULE
        ? undefined
        : from === 'fixture'
          ? `${root}${CONTENT_SNAPSHOT_FIXTURE}`
          : `\0${CONTENT_SNAPSHOT_MODULE}`,
  load(id) {
    if (id === `\0${LESSON_TEXTS_MODULE}`) return 'export default []'
    if (id !== `\0${CONTENT_SNAPSHOT_MODULE}`) return undefined
    if (from !== 'pulled') return 'export default []'
    return `export default JSON.parse(${JSON.stringify(readFileSync(`${root}${CONTENT_SNAPSHOT_FILE}`, 'utf8'))})`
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
