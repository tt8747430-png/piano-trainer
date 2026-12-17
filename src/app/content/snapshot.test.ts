import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { pullContentSnapshot, SNAPSHOT_PAGE, type SnapshotPull } from './snapshot'

const ENV = {
  VITE_SUPABASE_URL: 'https://project.supabase.co',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
}

const text = (en: string) => ({ en, ru: en })

const answering = (rows: readonly unknown[]) => {
  const asked: string[] = []
  const fetch: SnapshotPull['fetch'] = async (url, init) => {
    asked.push(`${url} ${init.headers.apikey}`)
    const offset = Number(new URL(url).searchParams.get('offset'))
    return { ok: true, status: 200, json: async () => rows.slice(offset, offset + SNAPSHOT_PAGE) }
  }
  return { asked, fetch }
}

const filed = (items: readonly object[]) => items.map((item) => ({ ...item, source: 'files' }))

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
        fromFiles: [],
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
      `https://project.supabase.co/rest/v1/content_items?status=eq.published&select=kind,id,version,body&order=kind.asc,id.asc&limit=${SNAPSHOT_PAGE}&offset=${2 * SNAPSHOT_PAGE} sb_publishable_test`,
    ])
    expect(written).toStrictEqual([JSON.stringify(rows)])
    expect(lines).toStrictEqual([
      `Read the published content: wrote ${SNAPSHOT_PAGE + 1} published rows and 0 from the content files.`,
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
    const unknown = { kind: 'pattern', id: 'p1', version: 'v', body: {} }
    const { lines, run } = pull({
      fetch: answering([...SNAPSHOT_FIXTURE, unversioned, unknown]).fetch,
    })
    await expect(run()).rejects.toThrow(
      '1 row is refused:\npiece loose: the row lacks a text id, a text version or a body',
    )
    expect(lines).toStrictEqual(['Skipped pattern p1: not a kind the app reads'])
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
      `The published content could not be read (fetch failed): kept the published rows on disk: wrote ${SNAPSHOT_FIXTURE.length} published rows and 0 from the content files.`,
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
      `The published content could not be read (the database answered 401): kept the published rows on disk: wrote ${SNAPSHOT_FIXTURE.length} published rows and 0 from the content files.`,
    ])
  })

  it('keeps the snapshot on disk when no database is set', async () => {
    const { files } = disk(JSON.stringify(SNAPSHOT_FIXTURE))
    const { lines, run } = pull({ env: {}, fetch: unreachable, files })
    await run()
    expect(lines).toStrictEqual([
      `VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not both set: kept the published rows on disk: wrote ${SNAPSHOT_FIXTURE.length} published rows and 0 from the content files.`,
    ])
  })

  it('builds from the content files when no database is set and no snapshot is on disk', async () => {
    const { written, files } = disk()
    const { lines, run } = pull({ env: {}, fetch: unreachable, files, fromFiles: SNAPSHOT_FIXTURE })
    await run()
    expect(written).toStrictEqual([JSON.stringify(filed(SNAPSHOT_FIXTURE))])
    expect(lines).toStrictEqual([
      `VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not both set, and no snapshot is on disk: wrote 0 published rows and ${SNAPSHOT_FIXTURE.length} from the content files.`,
    ])
  })

  it('builds from the content files when the database cannot be reached and no snapshot is on disk', async () => {
    const { written, files } = disk()
    const { run } = pull({ fetch: unreachable, files, fromFiles: SNAPSHOT_FIXTURE })
    await run()
    expect(written).toStrictEqual([JSON.stringify(filed(SNAPSHOT_FIXTURE))])
  })

  it('keeps an item with no published row from its content file, and lets a published row win', async () => {
    const [course, ...others] = SNAPSHOT_FIXTURE
    const house = others.find((item) => item.id === 'house')
    const houseFile = {
      kind: 'piece' as const,
      id: 'house',
      version: 'from-files',
      body: house?.body,
    }
    const { written, files } = disk()
    const { lines, run } = pull({
      fetch: answering(others).fetch,
      files,
      fromFiles: [houseFile, ...(course ? [course] : [])],
    })
    await run()
    expect(written).toStrictEqual([JSON.stringify([...others, ...filed(course ? [course] : [])])])
    expect(lines).toStrictEqual([
      `Read the published content: wrote ${others.length} published rows and 1 from the content files (course how-to-practise).`,
    ])
  })

  it("takes a kept snapshot's items from the content files again, as the files are now", async () => {
    const [course, ...others] = SNAPSHOT_FIXTURE
    const onDisk = [...others, ...filed(course ? [course] : [])]
    const edited = course ? [{ ...course, version: 'edited' }] : []
    const { written, files } = disk(JSON.stringify(onDisk))
    const { lines, run } = pull({ fetch: unreachable, files, fromFiles: edited })
    await run()
    expect(written).toStrictEqual([JSON.stringify([...others, ...filed(edited)])])
    expect(lines).toStrictEqual([
      `The published content could not be read (fetch failed): kept the published rows on disk: wrote ${others.length} published rows and 1 from the content files (course how-to-practise).`,
    ])
  })

  it('refuses a snapshot on disk that the parsers refuse', async () => {
    const broken = [{ kind: 'course', id: 'x', version: 'v', body: {} }]
    const { run } = pull({ env: {}, files: disk(JSON.stringify(broken)).files })
    await expect(run()).rejects.toThrow('1 row is refused:\ncourse x:')
  })
})
