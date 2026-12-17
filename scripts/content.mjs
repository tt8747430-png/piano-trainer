import { appServer, contentServer } from './content/server.mjs'

const COMMANDS = {
  pull: () => import('./content/pull.mjs'),
  sources: () => import('./content/sources.mjs'),
  schemas: () => import('./content/schemas.mjs'),
  corpus: () => import('./content/corpus.mjs'),
}

const [command = 'pull', ...args] = process.argv.slice(2)
const load = COMMANDS[command]
if (!load) {
  console.error(`npm run content -- <${Object.keys(COMMANDS).join('|')}> [arguments]`)
  process.exit(1)
}
const task = await load()
const vite = await (task.needsApp ? appServer() : contentServer())
try {
  await task.run(vite, args)
} catch (thrown) {
  console.error(`content ${command}: ${thrown instanceof Error ? thrown.message : thrown}`)
  process.exitCode = 1
} finally {
  await vite.close()
}
