import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer, loadEnv } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const SNAPSHOT_MODULE = 'virtual:content-snapshot'
const noSnapshotYet = {
  name: 'no-snapshot-yet',
  resolveId: (id) => (id === SNAPSHOT_MODULE ? `\0${SNAPSHOT_MODULE}` : undefined),
  load: (id) => (id === `\0${SNAPSHOT_MODULE}` ? 'export default []' : undefined),
}
const vite = await createServer({
  root,
  configFile: false,
  plugins: [noSnapshotYet],
  optimizeDeps: { noDiscovery: true, include: [] },
  resolve: { alias: { '@': `${root}src` } },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const { CONTENT_SNAPSHOT_FILE } = await vite.ssrLoadModule(
    '/src/shared/api/content/snapshot-file.ts',
  )
  const { pullContentSnapshot } = await vite.ssrLoadModule('/src/app/content/snapshot.ts')
  const file = `${root}${CONTENT_SNAPSHOT_FILE}`
  await pullContentSnapshot({
    env: loadEnv('production', root, 'VITE_'),
    fetch: (url, init) => fetch(url, init),
    files: {
      read: () => (existsSync(file) ? readFileSync(file, 'utf8') : undefined),
      write: (text) => writeFileSync(file, text),
    },
    log: (line) => console.log(`content: ${line}`),
  })
} catch (thrown) {
  console.error(`content: ${thrown instanceof Error ? thrown.message : thrown}`)
  process.exitCode = 1
} finally {
  await vite.close()
}
