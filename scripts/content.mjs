import { existsSync } from 'node:fs'
import { appServer, contentServer, root } from './content/server.mjs'
import { CONTENT_SNAPSHOT_FILE } from '../src/shared/api/content/snapshot-file.ts'

const COMMANDS = {
  pull: () => import('./content/pull.mjs'),
  sources: () => import('./content/sources.mjs'),
  schemas: () => import('./content/schemas.mjs'),
  corpus: () => import('./content/corpus.mjs'),
  canvas: () => import('./content/canvas.mjs'),
  covers: () => import('./content/covers.mjs'),
}

const [command = 'pull', ...args] = process.argv.slice(2)
const load = COMMANDS[command]
if (!load) {
  console.error(`npm run content -- <${Object.keys(COMMANDS).join('|')}> [arguments]`)
  process.exit(1)
}
const task = await load()
const from = args.includes('--fixture') ? 'fixture' : 'pulled'
if (task.usesSnapshot && from === 'pulled' && !existsSync(`${root}${CONTENT_SNAPSHOT_FILE}`)) {
  console.error(
    `content ${command}: ${CONTENT_SNAPSHOT_FILE} is missing: run npm run content first`,
  )
  process.exit(1)
}
const vite = await (task.needsApp ? appServer() : contentServer(task.usesSnapshot ? from : 'none'))
try {
  await task.run(vite, args)
} catch (thrown) {
  console.error(`content ${command}: ${thrown instanceof Error ? thrown.message : thrown}`)
  process.exitCode = 1
} finally {
  await vite.close()
}
