import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { root } from './server.mjs'
import { CONTENT_SNAPSHOT_FILE } from '../../src/shared/api/content/snapshot-file.ts'

export const usesSnapshot = true

export async function run(vite) {
  const { contentSources } = await vite.ssrLoadModule('/src/features/edit-text/index.ts')
  const rows = JSON.parse(readFileSync(`${root}${CONTENT_SNAPSHOT_FILE}`, 'utf8'))

  const { sources, refused } = contentSources(rows)
  const out = `${root}content-export/sources`
  rmSync(out, { recursive: true, force: true })
  const counts = {}
  for (const { kind, id, source, catalog } of sources) {
    const path = `${out}/${kind}/${id}`
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(`${path}.md`, source)
    writeFileSync(`${path}.ru.json`, `${JSON.stringify(catalog, null, 2)}\n`)
    counts[kind] = (counts[kind] ?? 0) + 1
  }
  console.log(
    `${Object.entries(counts)
      .map(([kind, n]) => `${n} ${kind}`)
      .join(', ')} compiled back as written, in content-export/sources/`,
  )
  for (const { kind, id, problem } of refused) console.log(`refused: ${kind} ${id}: ${problem}`)

  if (refused.length > 0) process.exitCode = 1
}
