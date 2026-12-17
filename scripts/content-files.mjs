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
    plugins: [noSnapshot],
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: { '@': `${root}src` } },
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
  })

export async function snapshotKindRecords(vite) {
  const load = (path) => vite.ssrLoadModule(path)
  const { fileRows } = await load('/src/app/content/file-rows.ts')
  const { LESSONS } = await load('/src/entities/lesson/content/index.ts')
  const { JOURNEYS } = await load('/src/entities/lesson/content/journeys.ts')
  const { COURSES } = await load('/src/entities/course/content/index.ts')
  const { PIECES } = await load('/src/entities/piece/content/pieces.ts')
  return fileRows({ pieces: PIECES, lessons: LESSONS, courses: COURSES, journeys: JOURNEYS })
}
