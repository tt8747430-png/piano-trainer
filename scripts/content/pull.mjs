import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { loadEnv } from 'vite'
import { root } from './server.mjs'

export async function run(vite) {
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
}
