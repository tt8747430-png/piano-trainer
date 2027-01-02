import { describe, expect, it } from 'vitest'
import type { CloudSync } from '@/shared/api/sync'
import { createMemoryStorage, guardedStorage } from '../safe-storage'
import { recordOf } from '../saved'
import { createSavedStore, saveNow } from '../saved-store'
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
      saves: [{ table: 'progress', key: 'pt-progress', version: 1 }],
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
    progress: {
      songs: { 'song-5': { times: 2 } },
      learned: { 'piece:song-5': 1, 'piece:song-6': 1 },
    },
  }
  const saves = [
    { table: 'pieces', key: 'pt-pieces', version: 1 },
    { table: 'practice_library', key: 'pt-practice', version: 1 },
    { table: 'progress', key: 'pt-progress', version: 1 },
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
    expect(state('pt-progress').learned).toEqual({
      [`piece:${idOf('Hymn')}`]: 1,
      'piece:song-6': 1,
    })
    const lines = state('pt-practice').progressions.map((each: { line: string }) => each.line)
    expect(lines.sort()).toEqual(['I-V', 'ii-V'])
    expect(held.get('pieces')?.data.songs).toEqual(songs)
    expect(await runner.syncNow()).toBe('synced')
    expect(state('pt-pieces').songs).toEqual(songs)
  })
})

describe('a change made here while a sync runs', () => {
  const pieces = (...songs: string[]) => ({ songs: songs.map((id) => ({ id })) })
  const row = (...songs: string[]): SyncDocument => ({
    ...ROW,
    data: { ...pieces(...songs), _version: 1 },
  })
  const saved = (...songs: string[]) => JSON.stringify({ state: pieces(...songs), version: 1 })

  const device = async () => {
    let held = row('waltz')
    const during: Partial<Record<'fetch' | 'push', () => void>> = {}
    const meanwhile = (step: 'fetch' | 'push') => {
      during[step]?.()
      delete during[step]
    }
    const cloud: CloudSync = {
      fetch: () => {
        const value = held
        meanwhile('fetch')
        return Promise.resolve({ ok: true, value })
      },
      push: (_table, document) => {
        meanwhile('push')
        held = document
        return Promise.resolve({ ok: true, value: null })
      },
    }
    const storage = createMemoryStorage()
    const runner = createSyncRunner({
      cloud,
      saves: [{ table: 'pieces', key: 'pt-pieces', version: 1 }],
      storage,
      announce: () => undefined,
    })
    await runner.syncNow()
    return {
      runner,
      during,
      write: (...songs: string[]) => runner.storage.setItem('pt-pieces', saved(...songs)),
      elsewhere: (...songs: string[]) => {
        held = row(...songs)
      },
      here: () => JSON.parse(storage.getItem('pt-pieces') ?? 'null').state,
      account: () => held.data,
    }
  }

  it.each(['fetch', 'push'] as const)(
    'stays, beside what another device added: during the %s',
    async (step) => {
      const { runner, during, write, elsewhere, here, account } = await device()
      elsewhere('waltz', 'there')
      if (step === 'push') write('waltz', 'first')
      const mine = step === 'push' ? ['waltz', 'first', 'later'] : ['waltz', 'later']
      during[step] = () => write(...mine)
      await runner.syncNow()
      await runner.syncNow()
      const ids = (held: { songs: { id: string }[] }) => held.songs.map(({ id }) => id).sort()
      expect(ids(here())).toEqual([...mine, 'there'].sort())
      expect(account()).toEqual({ ...here(), _version: 1 })
      expect(runner.status().waiting).toBe(0)
    },
  )

  it('is sent even when it goes back to what the account gave first', async () => {
    const { runner, write, account } = await device()
    write('waltz', 'hymn')
    await runner.syncNow()
    write('waltz')
    expect(runner.status().waiting).toBe(1)
    await runner.syncNow()
    expect(account()).toEqual({ ...pieces('waltz'), _version: 1 })
  })
})

describe('a sync whose answer is lost', () => {
  const minutesOf = (side: Readonly<Record<string, unknown>>) => Number(side.minutes ?? 0)

  function practising() {
    const storage = createMemoryStorage()
    const account: { held: SyncDocument | null; answers: boolean } = { held: null, answers: true }
    const runner = createSyncRunner({
      cloud: {
        fetch: () => Promise.resolve({ ok: true, value: account.held }),
        push: (_table, document) => {
          account.held = document
          return Promise.resolve(
            account.answers ? { ok: true, value: null } : { ok: false, reason: 'offline' },
          )
        },
      },
      saves: [
        {
          table: 'progress',
          key: 'pt-progress',
          version: 1,
          keepBoth: ({ merged, mine, theirs, base }) => ({
            ...merged,
            minutes: minutesOf(mine) + minutesOf(theirs) - minutesOf(base),
          }),
        },
      ],
      storage,
      announce: () => undefined,
    })
    const practise = (state: Record<string, unknown>) =>
      runner.storage.setItem('pt-progress', JSON.stringify({ state, version: 1 }))
    const here = (): unknown => JSON.parse(storage.getItem('pt-progress') ?? 'null')
    return { runner, account, practise, here }
  }

  it('counts the practice it sent once', async () => {
    const { runner, account, practise, here } = practising()
    practise({ minutes: 5 })
    await runner.syncNow()
    practise({ minutes: 10 })
    account.answers = false
    expect(await runner.syncNow()).toBe('offline')
    practise({ minutes: 16 })
    account.answers = true
    expect(await runner.syncNow()).toBe('synced')
    expect(here()).toEqual({ state: { minutes: 16 }, version: 1 })
    expect(account.held?.data).toEqual({ minutes: 16, _version: 1 })
  })

  it('still brings in what it had joined from another device', async () => {
    const { runner, account, practise, here } = practising()
    practise({ minutes: 5 })
    await runner.syncNow()
    account.held = {
      ...ROW,
      data: { minutes: 8, songs: { waltz: 1 }, _version: 1 },
      updatedAt: '2027-01-01T10:00:00.000Z',
    }
    practise({ minutes: 10 })
    account.answers = false
    await runner.syncNow()
    account.answers = true
    practise({ minutes: 11 })
    expect(await runner.syncNow()).toBe('synced')
    const both = { minutes: 14, songs: { waltz: 1 } }
    expect(here()).toEqual({ state: both, version: 1 })
    expect(account.held.data).toEqual({ ...both, _version: 1 })
  })
})

describe('two devices on one account', () => {
  const minutes = (side: Readonly<Record<string, unknown>>) => Number(side.minutes ?? 0)
  const practised = (state: Record<string, unknown>) => JSON.stringify({ state, version: 1 })

  function account() {
    const row: { held: SyncDocument | null } = { held: null }
    const device = () => {
      const line = { answers: true }
      const storage = createMemoryStorage()
      const runner = createSyncRunner({
        cloud: {
          fetch: () => Promise.resolve({ ok: true, value: row.held }),
          push: (_table, document, base) => {
            const refused = row.held && row.held.updatedAt !== base?.updatedAt ? row.held : null
            if (!refused) row.held = document
            return Promise.resolve(
              line.answers ? { ok: true, value: refused } : { ok: false, reason: 'offline' },
            )
          },
        },
        saves: [
          {
            table: 'progress',
            key: 'pt-progress',
            version: 1,
            keepBoth: ({ merged, mine, theirs, base }) => ({
              ...merged,
              minutes:
                Object.keys(base).length > 0
                  ? minutes(mine) + minutes(theirs) - minutes(base)
                  : Math.max(minutes(mine), minutes(theirs)),
            }),
          },
        ],
        storage,
        announce: () => undefined,
      })
      const practise = (more: number) => {
        const { state } = JSON.parse(storage.getItem('pt-progress') ?? practised({}))
        runner.storage.setItem('pt-progress', practised({ minutes: minutes(state) + more }))
      }
      return { runner, practise, line }
    }
    return { device, held: () => row.held?.data.minutes }
  }

  it('counts once what one sent with its answer lost, also when the other went on from it', async () => {
    const { device, held } = account()
    const [phone, laptop] = [device(), device()]
    phone.practise(5)
    await phone.runner.syncNow()
    await laptop.runner.syncNow()
    phone.practise(10)
    phone.line.answers = false
    await phone.runner.syncNow()
    phone.line.answers = true
    await laptop.runner.syncNow()
    laptop.practise(3)
    await laptop.runner.syncNow()
    phone.practise(1)
    await phone.runner.syncNow()
    expect(held()).toBe(19)
  })

  it('adds up practice done on both after each joined an empty account', async () => {
    const { device, held } = account()
    const [phone, laptop] = [device(), device()]
    await phone.runner.syncNow()
    await laptop.runner.syncNow()
    phone.practise(5)
    laptop.practise(7)
    await phone.runner.syncNow()
    await laptop.runner.syncNow()
    expect(held()).toBe(12)
  })
})

it('sends a change made while a sync is past it, before that sync ends', async () => {
  const storage = createMemoryStorage()
  const pushed: string[] = []
  const held: { change: (() => void) | null } = { change: null }
  const runner = createSyncRunner({
    cloud: {
      fetch: async (table) => {
        if (table === 'pieces') held.change?.()
        return { ok: true, value: null }
      },
      push: async (table) => {
        pushed.push(table)
        return { ok: true, value: null }
      },
    },
    saves: [
      { table: 'progress', key: 'pt-progress', version: 1 },
      { table: 'pieces', key: 'pt-pieces', version: 1 },
    ],
    storage,
    announce: () => undefined,
  })
  held.change = () => {
    held.change = null
    runner.storage.setItem('pt-progress', JSON.stringify({ state: { drill: 1 }, version: 1 }))
    void runner.syncNow()
  }
  expect(await runner.syncNow()).toBe('synced')
  expect(pushed).toEqual(['progress'])
  expect(runner.status().waiting).toBe(0)
})

describe('an account two devices write to at once', () => {
  const save = (...songs: string[]) =>
    JSON.stringify({
      state: { songs: Object.fromEntries(songs.map((id) => [id, id])) },
      version: 1,
    })
  const at = (minute: number) => `2027-01-01T10:0${minute}:00.000Z`

  it('keeps what one sends between the other’s reading and writing', async () => {
    const account: { held: SyncDocument | null } = { held: null }
    const clock = { minute: 1 }
    const device = (beforePush: () => Promise<unknown> = () => Promise.resolve()) =>
      createSyncRunner({
        cloud: {
          fetch: () => Promise.resolve({ ok: true, value: account.held }),
          push: async (_table, document, base) => {
            await beforePush()
            if (account.held && account.held.updatedAt !== base?.updatedAt)
              return { ok: true, value: account.held }
            account.held = document
            return { ok: true, value: null }
          },
        },
        saves: [{ table: 'pieces', key: 'pt-pieces', version: 1 }],
        storage: createMemoryStorage(),
        announce: () => undefined,
        now: () => at(clock.minute),
      })
    const phone = device()
    const meanwhile = { sync: false }
    const laptop = device(async () => {
      if (!meanwhile.sync) return
      meanwhile.sync = false
      await phone.syncNow()
    })
    phone.storage.setItem('pt-pieces', save('waltz'))
    await phone.syncNow()
    await laptop.syncNow()
    clock.minute = 2
    phone.storage.setItem('pt-pieces', save('waltz', 'phone'))
    clock.minute = 3
    laptop.storage.setItem('pt-pieces', save('waltz', 'laptop'))
    await laptop.syncNow()
    clock.minute = 4
    laptop.storage.setItem('pt-pieces', save('waltz', 'laptop', 'later'))
    meanwhile.sync = true
    await laptop.syncNow()
    expect(Object.keys(Object(account.held?.data.songs)).sort()).toEqual([
      'laptop',
      'later',
      'phone',
      'waltz',
    ])
  })
})

it('never notes as joined a save the full device could not keep', async () => {
  const disk = createMemoryStorage()
  const full = { now: false }
  const limited: Storage = {
    ...disk,
    get length() {
      return disk.length
    },
    setItem: (key, value) => {
      if (full.now && key === 'pt-pieces') throw new DOMException('full', 'QuotaExceededError')
      disk.setItem(key, value)
    },
  }
  const save = (...songs: string[]) =>
    JSON.stringify({
      state: { songs: Object.fromEntries(songs.map((id) => [id, id])) },
      version: 1,
    })
  const { cloud } = cloudWith({
    ...ROW,
    data: { songs: { waltz: 'waltz' }, _version: 1 },
  })
  const opened = () =>
    createSyncRunner({
      cloud,
      saves: [{ table: 'pieces', key: 'pt-pieces', version: 1 }],
      storage: guardedStorage(limited),
      announce: () => undefined,
    })
  await opened().syncNow()
  await cloud.push(
    'pieces',
    {
      ...ROW,
      data: { songs: { waltz: 'waltz', there: 'there' }, _version: 1 },
      updatedAt: '2026-12-02T10:00:00.000Z',
    },
    null,
  )
  full.now = true
  await opened().syncNow()
  full.now = false
  expect(disk.getItem('pt-pieces')).toBe(save('waltz'))
  const reopened = opened()
  reopened.storage.setItem('pt-pieces', save('waltz', 'mine'))
  await reopened.syncNow()
  const songs = JSON.parse(disk.getItem('pt-pieces') ?? 'null').state.songs
  expect(Object.keys(songs).sort()).toEqual(['mine', 'there', 'waltz'])
})

it('keeps a change the full device could not save when another tab saves the same', async () => {
  const disk = createMemoryStorage()
  const full = { now: false }
  const sync = createSyncRunner({
    cloud: cloudWith(null).cloud,
    saves: [{ table: 'pieces', key: 'pt-pieces', version: 1 }],
    storage: guardedStorage({
      ...disk,
      length: 1,
      setItem: (key, value) => {
        if (full.now) throw new DOMException('full', 'QuotaExceededError')
        disk.setItem(key, value)
      },
    }),
    announce: () => undefined,
  })
  const songsIn = (saved: unknown) => ({ songs: recordOf(recordOf(saved).songs) })
  const store = createSavedStore(
    { key: 'pt-pieces', version: 1, initial: songsIn(null), read: songsIn },
    { storage: sync.storage, join: sync.join, otherTabs: new EventTarget() },
  )
  full.now = true
  store.setState({ songs: { mine: 'mine' } })
  saveNow()
  disk.setItem('pt-pieces', JSON.stringify({ state: { songs: { theirs: 'theirs' } }, version: 1 }))
  full.now = false
  store.setState(({ songs }) => ({ songs: { ...songs, later: 'later' } }))
  saveNow()
  expect(Object.keys(store.getState().songs).sort()).toEqual(['later', 'mine', 'theirs'])
})

it('joins two first changes sent in the same moment from the empty account both started from', async () => {
  const { cloud } = cloudWith(null)
  const storage = createMemoryStorage()
  const joinedFrom: unknown[] = []
  const others: SyncDocument = {
    ...ROW,
    data: { seconds: 60, _version: 1 },
    updatedAt: '2026-12-02T10:00:00.000Z',
  }
  let first = true
  const sync = createSyncRunner({
    cloud: {
      fetch: cloud.fetch,
      push: async (table, document, base) => {
        if (!first) return cloud.push(table, document, base)
        first = false
        await cloud.push(table, others, null)
        return { ok: true, value: others }
      },
    },
    saves: [
      {
        table: 'progress',
        key: 'pt-progress',
        version: 1,
        keepBoth: ({ merged, base }) => {
          joinedFrom.push(base)
          return merged
        },
      },
    ],
    storage,
    announce: () => undefined,
  })
  await sync.syncNow()
  sync.storage.setItem('pt-progress', JSON.stringify({ state: { seconds: 30 }, version: 1 }))
  await sync.syncNow()
  expect(joinedFrom[0]).toEqual({ _version: 1 })
})

it('leaves the marks of a few devices in the account, however many have synced', async () => {
  const { cloud, pushed } = cloudWith(null)
  for (let at = 0; at < 60; at += 1) {
    const sync = createSyncRunner({
      cloud,
      saves: [{ table: 'views', key: 'pt-views', version: 1 }],
      storage: createMemoryStorage(),
      announce: () => undefined,
    })
    sync.storage.setItem('pt-views', JSON.stringify({ state: { at }, version: 1 }))
    await sync.syncNow()
  }
  const marks = pushed.map(({ trail = {} }) => Object.keys(trail))
  expect(Math.max(...marks.map(({ length }) => length))).toBe(32)
})

it('empties on the account what a restored backup did not have, and keeps what another device just made', async () => {
  const { cloud, pushed } = cloudWith({
    ...ROW,
    data: { songs: { waltz: 'waltz' }, _version: 1 },
  })
  const storage = createMemoryStorage()
  const sync = createSyncRunner({
    cloud,
    saves: [{ table: 'pieces', key: 'pt-pieces', version: 1 }],
    storage,
    announce: () => undefined,
  })
  await sync.syncNow()
  expect(storage.getItem('pt-pieces')).toContain('waltz')
  await cloud.push(
    'pieces',
    {
      ...ROW,
      data: { songs: { waltz: 'waltz', carol: 'carol' }, _version: 1 },
      updatedAt: '2026-12-02T10:00:00.000Z',
    },
    null,
  )
  storage.removeItem('pt-pieces')
  sync.noteRestored()
  await sync.syncNow()
  const songs = { carol: 'carol' }
  expect(pushed.at(-1)?.data).toEqual({ songs, _version: 1 })
  expect(storage.getItem('pt-pieces')).toBe(JSON.stringify({ state: { songs }, version: 1 }))
  expect(sync.status().waiting).toBe(0)
})
