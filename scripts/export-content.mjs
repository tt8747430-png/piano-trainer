import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const SNAPSHOT_MODULE = 'virtual:content-snapshot'
const noSnapshot = {
  name: 'no-snapshot',
  resolveId: (id) => (id === SNAPSHOT_MODULE ? `\0${SNAPSHOT_MODULE}` : undefined),
  load: (id) => (id === `\0${SNAPSHOT_MODULE}` ? 'export default []' : undefined),
}
const vite = await createServer({
  root,
  configFile: false,
  plugins: [noSnapshot],
  optimizeDeps: { noDiscovery: true, include: [] },
  resolve: { alias: { '@': `${root}src` } },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const load = (path) => vite.ssrLoadModule(path)
const { contentJsonSchemas } = await load('/src/app/content/content-json-schemas.ts')
const { contentProblems } = await load('/src/app/content/content-rows.ts')
const { tsRows } = await load('/src/app/content/ts-rows.ts')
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
const records = [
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
  ...tsRows(),
]
const problems = contentProblems(records)
if (problems.length > 0) throw new Error(`Content is refused:\n${problems.join('\n')}`)
const out = `${root}content-export`
rmSync(out, { recursive: true, force: true })
mkdirSync(out)
writeFileSync(`${out}/items.json`, JSON.stringify(records))
mkdirSync(`${out}/schemas`)
for (const { kind, schema } of contentJsonSchemas())
  writeFileSync(`${out}/schemas/${kind}.json`, `${JSON.stringify(schema, null, 2)}\n`)

const literal = (value) => `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`
const row = ({ kind, id, version, meta, body }) =>
  `('${kind}', '${id.replaceAll("'", "''")}', '${version}', 'published', 'everyone', ${literal(meta)}, ${literal(body)})`
const CHUNK = 400_000
let chunk = []
let size = 0
let n = 0
const flush = () => {
  if (chunk.length === 0) return
  const sql =
    'insert into public.content_items (kind, id, version, status, audience, meta, body) values\n' +
    chunk.join(',\n') +
    '\non conflict (kind, id) do update set version = excluded.version, status = excluded.status,' +
    ' meta = excluded.meta, body = excluded.body where content_items.version <> excluded.version;\n'
  writeFileSync(`${out}/seed-${String(n++).padStart(2, '0')}.sql`, sql)
  chunk = []
  size = 0
}
for (const record of records) {
  const line = row(record)
  if (size + line.length > CHUNK) flush()
  chunk.push(line)
  size += line.length
}
flush()
console.log(`${records.length} items, ${n} seed files in content-export/`)
await vite.close()
