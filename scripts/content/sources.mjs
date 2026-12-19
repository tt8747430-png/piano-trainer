import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute } from 'node:path'
import { root } from './server.mjs'

const IN_SQL = ['lesson', 'course']

const literal = (text) => `'${text.replaceAll("'", "''")}'`

const jsonb = (value) => `${literal(JSON.stringify(value))}::jsonb`

function migration(sources, remembered, pulledAt) {
  const rows = sources
    .map(
      ({ kind, id, version, source, catalog }) =>
        `  (${literal(kind)}, ${literal(id)}, ${literal(version)}, ${literal(source)}, ${jsonb(catalog)})`,
    )
    .join(',\n')
  const memory = remembered
    .map(
      ({ srcHash, src, tgt }) => `  ('ru', ${literal(srcHash)}, ${literal(src)}, ${literal(tgt)})`,
    )
    .join(',\n')
  const counts = IN_SQL.map(
    (kind) => `${sources.filter((each) => each.kind === kind).length} ${kind}s`,
  ).join(', ')
  return `-- Every published lesson and course gets its Markdown source and Russian catalog (consolidation A6), written by
-- \`npm run content -- sources --sql\` from the compiled rows pulled ${pulledAt}.
-- ${counts}; each source was compiled back and found equal to its row's body before it was written here.
--
-- Safe to run twice and safe beside edits made since: a source already kept (written in Texts and translations) is
-- left as it is, with its catalog, and a row whose published version has moved on since the pull gets nothing, so
-- no source here ever stands for a body other than the one it was checked against. No published row changes.
-- No drop or delete statement.

with written (kind, id, version, source_md, ru) as (
values
${rows}
),
kept as (
  insert into public.content_sources (kind, id, source_md, rev)
  select w.kind, w.id, w.source_md, 1
  from written w
  join public.content_items i
    on i.kind = w.kind and i.id = w.id and i.version = w.version and i.status = 'published'
  on conflict (kind, id) do nothing
  returning kind, id
)
insert into public.content_catalogs (kind, id, lang, entries, source_rev)
select w.kind, w.id, 'ru', w.ru, 1
from written w
join kept k on k.kind = w.kind and k.id = w.id
on conflict (kind, id, lang) do nothing;

-- The translation memory the editor offers from: every translated text of these catalogs, kept where not already.
insert into public.content_memory (lang, src_hash, src, tgt)
values
${memory}
on conflict (lang, src_hash) do nothing;
`
}

export async function run(vite, args) {
  const load = (path) => vite.ssrLoadModule(path)
  const { contentSources } = await load('/src/features/edit-text/index.ts')
  const { rememberedOf } = await load('/src/shared/lib/content-source/index.ts')
  const { CONTENT_SNAPSHOT_FILE } = await load('/src/shared/api/content/snapshot-file.ts')
  const snapshotFile = `${root}${CONTENT_SNAPSHOT_FILE}`
  const rows = JSON.parse(readFileSync(snapshotFile, 'utf8'))
  const versions = new Map(rows.map(({ kind, id, version }) => [`${kind} ${id}`, version]))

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

  const at = args.indexOf('--sql')
  if (at !== -1) {
    const file = args[at + 1]
    if (!file) throw new Error('--sql needs the migration file to write')
    const inSql = sources
      .filter(({ kind }) => IN_SQL.includes(kind))
      .map((each) => ({ ...each, version: versions.get(`${each.kind} ${each.id}`) }))
    const remembered = [
      ...new Map(
        inSql.flatMap(({ catalog }) => rememberedOf(catalog)).map((each) => [each.srcHash, each]),
      ).values(),
    ]
    const { mtime } = statSync(snapshotFile)
    const target = isAbsolute(file) ? file : `${root}${file}`
    writeFileSync(target, migration(inSql, remembered, mtime.toISOString().slice(0, 16)))
    console.log(`${inSql.length} sources, ${remembered.length} remembered texts in ${file}`)
  }
  if (refused.length > 0) process.exitCode = 1
}
