import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { contentServer, root, snapshotKindRecords } from './content-files.mjs'

const vite = await contentServer()
const { contentSources, compileSource } = await vite.ssrLoadModule(
  '/src/app/content/content-sources.ts',
)
const rows = await snapshotKindRecords(vite)

const out = `${root}content-export/sources`
rmSync(out, { recursive: true, force: true })
const refused = []
const counts = {}
for (const { kind, id, source, catalog, body } of contentSources(rows)) {
  const compiled = compileSource(kind, source, { ru: catalog })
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
