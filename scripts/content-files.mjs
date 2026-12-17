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
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error',
  })

export async function snapshotKindRecords(vite) {
  const load = (path) => vite.ssrLoadModule(path)
  const { contentHash } = await load('/src/shared/lib/content-hash.ts')
  const { courseRecord } = await load('/src/entities/course/model/types.ts')
  const { pieceRecordBody, pieceRecordMeta } = await load(
    '/src/entities/piece/model/content-record.ts',
  )
  const { LESSONS } = await load('/src/entities/lesson/content/index.ts')
  const { JOURNEYS } = await load('/src/entities/lesson/content/journeys.ts')
  const { COURSES } = await load('/src/entities/course/content/index.ts')
  const { PIECES } = await load('/src/entities/piece/content/pieces.ts')
  const record = (kind, id, meta, body) => ({
    kind,
    id,
    version: contentHash(JSON.stringify(body)),
    meta,
    body,
  })
  const lessonMeta = (lesson) => ({ title: lesson.title })
  return [
    ...PIECES.map((piece) =>
      record('piece', piece.id, pieceRecordMeta(piece), pieceRecordBody(piece)),
    ),
    ...LESSONS.map((lesson) => record('lesson', lesson.id, lessonMeta(lesson), lesson)),
    ...COURSES.flatMap((course) =>
      course.lessons.map((lesson) =>
        record('lesson', `${course.id}/${lesson.id}`, lessonMeta(lesson), lesson),
      ),
    ),
    ...COURSES.map((course) =>
      record('course', course.id, { title: course.title }, courseRecord(course)),
    ),
    ...JOURNEYS.map((journey) => record('journey', journey.id, { title: journey.title }, journey)),
  ]
}
