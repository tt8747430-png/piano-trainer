import { describe, expect, it } from 'vitest'
import type { CloudSync } from '@/shared/api/sync'
import { createMemoryStorage } from '../safe-storage'
import type { SyncDocument } from './merge'
import { createSyncRunner, type TakenSyncSave } from './runner'

function cloudWith(row: SyncDocument | null) {
  const pushed: SyncDocument[] = []
  let held = row
  const cloud: CloudSync = {
    fetch: () => Promise.resolve({ ok: true, value: held }),
    push: (_table, document) => {
      pushed.push(document)
      held = document
      return Promise.resolve({ ok: true, value: null })
    },
  }
  return { cloud, pushed }
}

const ROW: SyncDocument = {
  id: 'state',
  data: { sheets: ['Waltz'], _version: 5 },
  updatedAt: '2026-12-01T10:00:00.000Z',
  deleted: false,
}

const NOTES: TakenSyncSave = {
  table: 'chord_sheets',
  into: 'pt-notes',
  take: (into, taken) => {
    const state = into?.state
    const items = typeof state === 'object' && state !== null && 'items' in state ? state.items : []
    const held = Array.isArray(items) ? items.map(String) : []
    const theirs =
      typeof taken.state === 'object' && taken.state !== null && 'sheets' in taken.state
        ? taken.state.sheets
        : []
    const fresh = (Array.isArray(theirs) ? theirs : [])
      .map(String)
      .filter((each) => !held.includes(each))
    return fresh.length === 0 ? null : { state: { items: [...held, ...fresh] }, version: 1 }
  },
}

const runnerOf = (cloud: CloudSync, storage: Storage, announced: string[] = []) =>
  createSyncRunner({
    cloud,
    saves: [],
    taken: [NOTES],
    storage,
    announce: (key) => announced.push(key),
    now: () => '2026-12-19T10:00:00.000Z',
  })

describe('a cloud row taken into another save', () => {
  it('is read in once, and marked taken only once the save holds all of it', async () => {
    const { cloud, pushed } = cloudWith(ROW)
    const storage = createMemoryStorage()
    const announced: string[] = []
    const runner = runnerOf(cloud, storage, announced)

    expect(await runner.syncNow()).toBe('synced')
    expect(storage.getItem('pt-notes')).toBe(
      JSON.stringify({ state: { items: ['Waltz'] }, version: 1 }),
    )
    expect(announced).toEqual(['pt-notes'])
    expect(pushed).toEqual([])

    expect(await runner.syncNow()).toBe('synced')
    expect(pushed).toEqual([{ ...ROW, updatedAt: '2026-12-19T10:00:00.000Z', deleted: true }])

    expect(await runner.syncNow()).toBe('synced')
    expect(pushed).toHaveLength(1)
  })

  it('does nothing with no row', async () => {
    const { cloud, pushed } = cloudWith(null)
    const storage = createMemoryStorage()
    expect(await runnerOf(cloud, storage).syncNow()).toBe('synced')
    expect(storage.getItem('pt-notes')).toBeNull()
    expect(pushed).toEqual([])
  })
})

describe('the first sync of a browser that already holds saves', () => {
  const first = async (here: Record<string, unknown>, account: Record<string, unknown>) => {
    const { cloud, pushed } = cloudWith({ ...ROW, data: { ...account, _version: 1 } })
    const storage = createMemoryStorage()
    const runner = createSyncRunner({
      cloud,
      saves: [{ table: 'progress', key: 'pt-progress' }],
      storage,
      announce: () => undefined,
      now: () => '2026-12-19T10:00:00.000Z',
    })
    runner.storage.setItem('pt-progress', JSON.stringify({ state: here, version: 1 }))
    expect(await runner.syncNow()).toBe('synced')
    const saved: unknown = JSON.parse(storage.getItem('pt-progress') ?? 'null')
    return { saved, pushed }
  }

  it.each([
    [
      'entries by name',
      { songs: { waltz: { times: 1 }, here: { times: 2 } } },
      { songs: { waltz: { times: 9 }, there: { times: 3 } } },
      { songs: { waltz: { times: 9 }, there: { times: 3 }, here: { times: 2 } } },
    ],
    [
      'entries with an id',
      { songs: [{ id: 'waltz', bars: 1 }, { id: 'here' }] },
      { songs: [{ id: 'waltz', bars: 9 }, { id: 'there' }] },
      { songs: [{ id: 'waltz', bars: 9 }, { id: 'there' }, { id: 'here' }] },
    ],
  ])("keeps the account's copy of what both hold: %s", async (_, here, account, expected) => {
    const { saved, pushed } = await first(here, account)
    expect(saved).toEqual({ state: expected, version: 1 })
    expect(pushed.at(-1)?.data).toEqual({ ...expected, _version: 1 })
  })
})

describe('things two devices made under one old number', () => {
  const tables = {
    pieces: { songs: [{ id: 'song-5', title: 'Waltz', added: '2026-12-01' }] },
    practice_library: { progressions: [{ id: 'progression-1', line: 'I-V' }] },
    progress: { songs: { 'song-5': { times: 9 } } },
  }
  const here = {
    pieces: {
      songs: [
        { id: 'song-5', title: 'Hymn', added: '2026-12-02' },
        { id: 'song-6', title: 'March', added: '2026-12-02' },
      ],
    },
    practice_library: { progressions: [{ id: 'progression-1', line: 'ii-V' }] },
    progress: { songs: { 'song-5': { times: 2 } } },
  }
  const saves = [
    { table: 'pieces', key: 'pt-pieces' },
    { table: 'practice_library', key: 'pt-practice' },
    { table: 'progress', key: 'pt-progress' },
  ] as const

  it('all stay, and what belongs to each follows it', async () => {
    const held = new Map<string, SyncDocument>(
      Object.entries(tables).map(([table, data]) => [
        table,
        { ...ROW, data: { ...data, _version: 1 } },
      ]),
    )
    const cloud: CloudSync = {
      fetch: (table) => Promise.resolve({ ok: true, value: held.get(table) ?? null }),
      push: (table, document) => {
        held.set(table, document)
        return Promise.resolve({ ok: true, value: null })
      },
    }
    const storage = createMemoryStorage()
    const runner = createSyncRunner({ cloud, saves, storage, announce: () => undefined })
    for (const { table, key } of saves)
      runner.storage.setItem(key, JSON.stringify({ state: here[table], version: 1 }))
    expect(await runner.syncNow()).toBe('synced')
    const state = (key: string) => JSON.parse(storage.getItem(key) ?? 'null').state
    const songs: { id: string; title: string }[] = state('pt-pieces').songs
    expect(songs.map(({ title }) => title).sort()).toEqual(['Hymn', 'March', 'Waltz'])
    const idOf = (title: string) => songs.find((song) => song.title === title)?.id ?? ''
    expect([idOf('Waltz'), idOf('March')]).toEqual(['song-5', 'song-6'])
    expect(state('pt-progress').songs).toEqual({
      'song-5': { times: 9 },
      [idOf('Hymn')]: { times: 2 },
    })
    const lines = state('pt-practice').progressions.map((each: { line: string }) => each.line)
    expect(lines.sort()).toEqual(['I-V', 'ii-V'])
    expect(held.get('pieces')?.data.songs).toEqual(songs)
    expect(await runner.syncNow()).toBe('synced')
    expect(state('pt-pieces').songs).toEqual(songs)
  })
})
