import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { loadEnv } from 'vite'
import { contentServer, root, snapshotKindRecords } from './content-files.mjs'

const vite = await contentServer()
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
    fromFiles: (await snapshotKindRecords(vite)).map(({ kind, id, version, body }) => ({
      kind,
      id,
      version,
      body,
    })),
    log: (line) => console.log(`content: ${line}`),
  })
} catch (thrown) {
  console.error(`content: ${thrown instanceof Error ? thrown.message : thrown}`)
  process.exitCode = 1
} finally {
  await vite.close()
}
