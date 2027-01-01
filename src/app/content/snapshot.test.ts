import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { pullContentSnapshot, SNAPSHOT_PAGE, type SnapshotPull } from './snapshot'

const ENV = {
  VITE_SUPABASE_URL: 'https://project.supabase.co',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
}

const text = (en: string) => ({ en, ru: en })

const answering = (rows: readonly unknown[], most = SNAPSHOT_PAGE) => {
  const asked: string[] = []
  const fetch: SnapshotPull['fetch'] = async (url, init) => {
    asked.push(`${url} ${init.headers.apikey}`)
    const offset = Number(new URL(url).searchParams.get('offset'))
    return { ok: true, status: 200, json: async () => rows.slice(offset, offset + most) }
  }
  return { asked, fetch }
}

const unreachable: SnapshotPull['fetch'] = async () => {
  throw new TypeError('fetch failed')
}

const disk = (held?: string) => {
  const written: string[] = []
  return {
    written,
    files: { read: () => held, write: (text: string) => void written.push(text) },
  }
}

const pull = (fields: Partial<SnapshotPull>) => {
  const lines: string[] = []
  return {
    lines,
    run: () =>
      pullContentSnapshot({
        env: ENV,
        fetch: answering([]).fetch,
        files: disk().files,
        log: (line) => void lines.push(line),
        ...fields,
      }),
  }
}

describe('pullContentSnapshot', () => {
  it('writes every published row, page by page', async () => {
    const rows = Array.from({ length: SNAPSHOT_PAGE + 1 }, (_, n) => ({
      kind: 'journey',
      id: `j${n}`,
      version: `v${n}`,
      body: {
        id: `j${n}`,
        stage: 'beginner',
        title: text('Journey'),
        goal: text('Goal'),
        chapters: [],
      },
    }))
    const { asked, fetch } = answering(rows)
    const { written, files } = disk()
    const { lines, run } = pull({ fetch, files })
    await run()
    expect(asked).toStrictEqual([
      `https://project.supabase.co/rest/v1/content_items?status=eq.published&select=kind,id,version,body&order=kind.asc,id.asc&limit=${SNAPSHOT_PAGE}&offset=0 sb_publishable_test`,
      `https://project.supabase.co/rest/v1/content_items?status=eq.published&select=kind,id,version,body&order=kind.asc,id.asc&limit=${SNAPSHOT_PAGE}&offset=${SNAPSHOT_PAGE} sb_publishable_test`,
      `https://project.supabase.co/rest/v1/content_items?status=eq.published&select=kind,id,version,body&order=kind.asc,id.asc&limit=${SNAPSHOT_PAGE}&offset=${SNAPSHOT_PAGE + 1} sb_publishable_test`,
    ])
    expect(written).toStrictEqual([JSON.stringify(rows)])
    expect(lines).toStrictEqual([
      `Read the published content: wrote ${SNAPSHOT_PAGE + 1} published rows.`,
    ])
  })

  it('refuses a row its parser refuses, naming it, and writes nothing', async () => {
    const broken = { kind: 'lesson', id: 'broken', version: 'v', body: { id: 'broken' } }
    const { written, files } = disk()
    const { run } = pull({ fetch: answering([...SNAPSHOT_FIXTURE, broken]).fetch, files })
    await expect(run()).rejects.toThrow('1 row is refused:\nlesson broken: title')
    expect(written).toStrictEqual([])
  })

  it('refuses a row of a known kind with no version, and skips a kind the app does not read', async () => {
    const unversioned = { kind: 'piece', id: 'loose', version: null, body: {} }
    const unknown = { kind: 'book', id: 'b1', version: 'v', body: {} }
    const { lines, run } = pull({
      fetch: answering([...SNAPSHOT_FIXTURE, unversioned, unknown]).fetch,
    })
    await expect(run()).rejects.toThrow(
      '1 row is refused:\npiece loose: the row lacks a text id, a text version or a body',
    )
    expect(lines).toStrictEqual(['Skipped book b1: not a kind the app reads'])
  })

  it('refuses a link that lands nowhere, naming it', async () => {
    const journey = {
      kind: 'journey',
      id: 'lost',
      version: 'v',
      body: {
        id: 'lost',
        stage: 'advanced',
        title: text('Lost'),
        goal: text('Find it'),
        chapters: [
          { id: 'one', title: text('One'), steps: [{ kind: 'lesson', lessonId: 'gone' }] },
        ],
      },
    }
    const { written, files } = disk()
    const { run } = pull({ fetch: answering([...SNAPSHOT_FIXTURE, journey]).fetch, files })
    await expect(run()).rejects.toThrow(
      'journey lost: chapters.0.steps.0.lessonId links to lesson gone, which is not there',
    )
    expect(written).toStrictEqual([])
  })

  it('keeps the snapshot on disk when the database cannot be reached', async () => {
    const { written, files } = disk(JSON.stringify(SNAPSHOT_FIXTURE))
    const { lines, run } = pull({ fetch: unreachable, files })
    await run()
    expect(written).toStrictEqual([JSON.stringify(SNAPSHOT_FIXTURE)])
    expect(lines).toStrictEqual([
      `The published content could not be read (fetch failed): kept the published rows on disk: wrote ${SNAPSHOT_FIXTURE.length} published rows.`,
    ])
  })

  it('keeps the snapshot on disk when the database refuses the key', async () => {
    const refusing: SnapshotPull['fetch'] = async () => ({
      ok: false,
      status: 401,
      json: async () => ({}),
    })
    const { written, files } = disk(JSON.stringify(SNAPSHOT_FIXTURE))
    const { lines, run } = pull({ fetch: refusing, files })
    await run()
    expect(written).toStrictEqual([JSON.stringify(SNAPSHOT_FIXTURE)])
    expect(lines).toStrictEqual([
      `The published content could not be read (the database answered 401): kept the published rows on disk: wrote ${SNAPSHOT_FIXTURE.length} published rows.`,
    ])
  })

  it('reads every row when the database sends shorter pages than asked', async () => {
    const { fetch } = answering(SNAPSHOT_FIXTURE, 2)
    const { written, files } = disk()
    await pull({ fetch, files }).run()
    expect(written).toStrictEqual([JSON.stringify(SNAPSHOT_FIXTURE)])
  })

  it.each([
    ['answers with no rows', 'the database answered with no published rows', async () => []],
    [
      'breaks off its answer',
      'Unexpected end of JSON input',
      async () => {
        throw new SyntaxError('Unexpected end of JSON input')
      },
    ],
  ])('keeps the snapshot on disk when the database %s', async (_case, why, json) => {
    const { written, files } = disk(JSON.stringify(SNAPSHOT_FIXTURE))
    const { lines, run } = pull({ fetch: async () => ({ ok: true, status: 200, json }), files })
    await run()
    expect(written).toStrictEqual([JSON.stringify(SNAPSHOT_FIXTURE)])
    expect(lines).toStrictEqual([
      `The published content could not be read (${why}): kept the published rows on disk: wrote ${SNAPSHOT_FIXTURE.length} published rows.`,
    ])
  })

  it('keeps the snapshot on disk when no database is set', async () => {
    const { files } = disk(JSON.stringify(SNAPSHOT_FIXTURE))
    const { lines, run } = pull({ env: {}, fetch: unreachable, files })
    await run()
    expect(lines).toStrictEqual([
      `VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not both set: kept the published rows on disk: wrote ${SNAPSHOT_FIXTURE.length} published rows.`,
    ])
  })

  it('refuses to build when no database is set and no snapshot is on disk', async () => {
    const { written, files } = disk()
    const { run } = pull({ env: {}, fetch: unreachable, files })
    await expect(run()).rejects.toThrow(
      'VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not both set, and no snapshot is on disk',
    )
    expect(written).toStrictEqual([])
  })

  it('refuses to build when the database cannot be reached and no snapshot is on disk', async () => {
    const { written, files } = disk()
    const { run } = pull({ fetch: unreachable, files })
    await expect(run()).rejects.toThrow(
      'The published content could not be read (fetch failed), and no snapshot is on disk',
    )
    expect(written).toStrictEqual([])
  })

  it('refuses a snapshot on disk that the parsers refuse', async () => {
    const broken = [{ kind: 'course', id: 'x', version: 'v', body: {} }]
    const { run } = pull({ env: {}, files: disk(JSON.stringify(broken)).files })
    await expect(run()).rejects.toThrow('1 row is refused:\ncourse x:')
  })
})
