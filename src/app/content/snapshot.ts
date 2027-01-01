import { isContentItem, isContentKind, type ContentItem } from '@/shared/api/content'
import { contentProblems } from './content-rows'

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
  readonly log: (line: string) => void
}

export const SNAPSHOT_PAGE = 500

class Unreachable extends Error {}

const pageUrl = (base: string, offset: number) =>
  `${base.replace(/\/+$/, '')}/rest/v1/content_items?status=eq.published` +
  `&select=kind,id,version,body&order=kind.asc,id.asc&limit=${SNAPSHOT_PAGE}&offset=${offset}`

async function answerOf(url: string, key: string, fetch: SnapshotPull['fetch']): Promise<unknown> {
  try {
    const response = await fetch(url, { headers: { apikey: key } })
    if (response.ok) return await response.json()
    throw new Unreachable(`the database answered ${response.status}`)
  } catch (thrown) {
    if (thrown instanceof Unreachable) throw thrown
    throw new Unreachable(thrown instanceof Error ? thrown.message : String(thrown))
  }
}

async function publishedRows(
  url: string,
  key: string,
  fetch: SnapshotPull['fetch'],
): Promise<readonly unknown[]> {
  const rows: unknown[] = []
  for (;;) {
    const page = await answerOf(pageUrl(url, rows.length), key, fetch)
    if (!Array.isArray(page)) throw new Unreachable('the database answered with no list of rows')
    if (page.length > 0) rows.push(...page)
    else if (rows.length > 0) return rows
    else throw new Unreachable('the database answered with no published rows')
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
    ...contentProblems(items),
  ]
  if (problems.length > 0)
    throw new Error(
      `${problems.length} ${problems.length === 1 ? 'row is' : 'rows are'} refused:\n${problems.join('\n')}`,
    )
  return items.map(({ kind, id, version, body }) => ({ kind, id, version, body }))
}

function written({ files, log }: SnapshotPull, rows: readonly unknown[], why: string): void {
  const items = checked(rows, log)
  files.write(JSON.stringify(items))
  log(`${why}: wrote ${items.length} published rows.`)
}

function keptSnapshot(pull: SnapshotPull, why: string): void {
  const text = pull.files.read()
  if (text === undefined)
    throw new Error(`${why}, and no snapshot is on disk: the app has no content to build with.`)
  const rows: unknown = JSON.parse(text)
  if (!Array.isArray(rows))
    throw new Error(`${why}, and the snapshot on disk holds no list of rows.`)
  written(pull, rows, `${why}: kept the published rows on disk`)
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
