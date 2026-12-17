import { mkdirSync, writeFileSync } from 'node:fs'
import { contentServer, root } from './content-files.mjs'

const vite = await contentServer()
const load = (path) => vite.ssrLoadModule(path)
const { WRITTEN_STYLES } = await load('/src/entities/pattern/content/styles/index.ts')
const { contentProblems } = await load('/src/app/content/content-rows.ts')
const { contentHash } = await load('/src/shared/lib/index.ts')
await vite.close()

const rows = WRITTEN_STYLES.map((written, at) => {
  const { id, ...rest } = written
  const body = JSON.parse(JSON.stringify({ id, order: at + 1, ...rest }))
  return {
    kind: 'style',
    id,
    version: contentHash(JSON.stringify(body)),
    status: 'published',
    audience: 'everyone',
    meta: { title: body.name },
    body,
  }
})
const problems = contentProblems(rows)
if (problems.length > 0) throw new Error(`Style rows are refused:\n${problems.join('\n')}`)
const out = `${root}content-export`
mkdirSync(out, { recursive: true })
writeFileSync(`${out}/style-rows.json`, `${JSON.stringify(rows, null, 2)}\n`)
console.log(`${rows.length} style rows in content-export/style-rows.json`)
