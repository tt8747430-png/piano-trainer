import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { contentServer, root } from './content-files.mjs'

const vite = await contentServer()
const load = (path) => vite.ssrLoadModule(path)
const { contentSources, compileText } = await load('/src/features/edit-text/index.ts')
const { CONTENT_SNAPSHOT_FILE } = await load('/src/shared/api/content/snapshot-file.ts')
const rows = JSON.parse(readFileSync(`${root}${CONTENT_SNAPSHOT_FILE}`, 'utf8'))

const out = `${root}content-export/sources`
rmSync(out, { recursive: true, force: true })
const refused = []
const counts = {}
for (const { kind, id, source, catalog, body } of contentSources(rows)) {
  const compiled = compileText(kind, source, { ru: catalog })
  if (!compiled.ok || !isDeepStrictEqual(compiled.value, body)) refused.push(`${kind} ${id}`)
  const path = `${out}/${kind}/${id}`
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(`${path}.md`, source)
  writeFileSync(`${path}.ru.json`, `${JSON.stringify(catalog, null, 2)}\n`)
  counts[kind] = (counts[kind] ?? 0) + 1
}
await vite.close()
if (refused.length > 0) {
  console.error(`Not compiled back as written:\n${refused.join('\n')}`)
  process.exit(1)
}
console.log(
  `${Object.entries(counts)
    .map(([kind, n]) => `${n} ${kind}`)
    .join(', ')} in content-export/sources/`,
)
