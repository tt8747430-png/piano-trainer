import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const vite = await createServer({
  root,
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const { contentSources, compileSource } = await vite.ssrLoadModule(
  '/src/app/content/content-sources.ts',
)

const out = `${root}content-export/sources`
rmSync(out, { recursive: true, force: true })
const refused = []
const counts = {}
for (const { kind, id, source, catalog, body } of contentSources()) {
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
