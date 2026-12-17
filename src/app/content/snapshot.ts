import { isContentItem, isContentKind, type ContentItem } from '@/shared/api/content'
import { contentProblems } from './content-rows'
import { tsRows } from './ts-rows'

export interface SnapshotEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
}

export interface SnapshotFiles {
  read(): string | undefined
  write(text: string): void
}

interface SnapshotResponse {
  readonly ok: boolean
  readonly status: number
  json(): Promise<unknown>
}

export interface SnapshotPull {
  readonly env: SnapshotEnv
  readonly fetch: (
    url: string,
    init: { headers: Record<string, string> },
  ) => Promise<SnapshotResponse>
  readonly files: SnapshotFiles
  readonly fromFiles: readonly ContentItem[]
  readonly log: (line: string) => void
}

export const SNAPSHOT_PAGE = 500

class Unreachable extends Error {}

const pageUrl = (base: string, offset: number) =>
  `${base.replace(/\/+$/, '')}/rest/v1/content_items?status=eq.published` +
  `&select=kind,id,version,body&order=kind.asc,id.asc&limit=${SNAPSHOT_PAGE}&offset=${offset}`

async function publishedRows(
  url: string,
  key: string,
  fetch: SnapshotPull['fetch'],
): Promise<readonly unknown[]> {
  const rows: unknown[] = []
  for (let offset = 0; ; offset += SNAPSHOT_PAGE) {
    let response: SnapshotResponse
    try {
      response = await fetch(pageUrl(url, offset), { headers: { apikey: key } })
    } catch (thrown) {
      throw new Unreachable(thrown instanceof Error ? thrown.message : String(thrown))
    }
    if (!response.ok) throw new Unreachable(`the database answered ${response.status}`)
    const page = await response.json()
    if (!Array.isArray(page)) throw new Unreachable('the database answered with no list of rows')
    rows.push(...page)
    if (page.length === 0) return rows
  }
}

const named = (row: unknown): string =>
  typeof row === 'object' && row !== null && 'kind' in row && 'id' in row
    ? `${String(row.kind)} ${String(row.id)}`
    : JSON.stringify(row).slice(0, 80)

const ofKnownKind = (row: unknown): boolean =>
  typeof row === 'object' &&
  row !== null &&
  'kind' in row &&
  typeof row.kind === 'string' &&
  isContentKind(row.kind)

function checked(rows: readonly unknown[], log: SnapshotPull['log']): readonly ContentItem[] {
  const items = rows.filter(isContentItem)
  const others = rows.filter((row) => !isContentItem(row))
  for (const row of others.filter((row) => !ofKnownKind(row)))
    log(`Skipped ${named(row)}: not a kind the app reads`)
  const problems = [
    ...others
      .filter(ofKnownKind)
      .map((row) => `${named(row)}: the row lacks a text id, a text version or a body`),
    ...contentProblems(items, tsRows()),
  ]
  if (problems.length > 0)
    throw new Error(
      `${problems.length} ${problems.length === 1 ? 'row is' : 'rows are'} refused:\n${problems.join('\n')}`,
    )
  return items.map(({ kind, id, version, body }) => ({ kind, id, version, body }))
}

const keyOf = ({ kind, id }: ContentItem) => `${kind} ${id}`

const FROM_FILES = 'files'

const fromFiles = (row: unknown): boolean =>
  typeof row === 'object' && row !== null && 'source' in row && row.source === FROM_FILES

function written(
  { files, fromFiles, log }: SnapshotPull,
  published: readonly unknown[],
  why: string,
): void {
  const held = new Set(published.filter(isContentItem).map(keyOf))
  const filling = fromFiles.filter((item) => !held.has(keyOf(item)))
  const items = checked([...published, ...filling], log)
  files.write(
    JSON.stringify(
      items.map((item) => (held.has(keyOf(item)) ? item : { ...item, source: FROM_FILES })),
    ),
  )
  log(
    `${why}: wrote ${held.size} published rows and ${filling.length} from the content files` +
      (held.size > 0 && filling.length > 0 ? ` (${filling.map(keyOf).join(', ')})` : '') +
      '.',
  )
}

function keptSnapshot(pull: SnapshotPull, why: string): void {
  const text = pull.files.read()
  if (text === undefined) return written(pull, [], `${why}, and no snapshot is on disk`)
  const rows: unknown = JSON.parse(text)
  if (!Array.isArray(rows))
    throw new Error(`${why}, and the snapshot on disk holds no list of rows.`)
  written(
    pull,
    rows.filter((row) => !fromFiles(row)),
    `${why}: kept the published rows on disk`,
  )
}

export async function pullContentSnapshot(pull: SnapshotPull): Promise<void> {
  const { env, fetch } = pull
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key)
    return keptSnapshot(
      pull,
      'VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not both set',
    )
  let rows: readonly unknown[]
  try {
    rows = await publishedRows(url, key, fetch)
  } catch (thrown) {
    if (thrown instanceof Unreachable)
      return keptSnapshot(pull, `The published content could not be read (${thrown.message})`)
    throw thrown
  }
  written(pull, rows, 'Read the published content')
}
