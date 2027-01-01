import { expect, it } from 'vitest'
import type { CloudSync } from '@/shared/api/sync'
import { createMemoryStorage } from '../safe-storage'
import type { SyncDocument } from './merge'
import { createSyncRunner } from './runner'

const KEY = 'pt-pieces'
const save = (...songs: string[]) =>
  JSON.stringify({ state: { songs: Object.fromEntries(songs.map((s) => [s, s])) }, version: 1 })

const STEPS = {
  1: (saved: unknown) => ({ ...Object(saved), renamed: true }),
}
const upgraded = (...songs: string[]) => {
  const { state } = JSON.parse(save(...songs))
  return JSON.stringify({ state: { ...state, renamed: true }, version: 2 })
}
const cloudSongs = (version: number, ...songs: string[]) => ({
  songs: Object.fromEntries(songs.map((s) => [s, s])),
  ...(version > 1 && { renamed: true }),
  _version: version,
})

function device() {
  const rows = new Map<string, SyncDocument>()
  let who = 'anna'
  let arriving: SyncDocument | null = null
  const cloud: CloudSync = {
    fetch: () => Promise.resolve({ ok: true, value: rows.get(who) ?? null }),
    push: (_table, document) => {
      const between = arriving
      arriving = null
      if (between) {
        rows.set(who, between)
        return Promise.resolve({ ok: true, value: between })
      }
      rows.set(who, document)
      return Promise.resolve({ ok: true, value: null })
    },
  }
  const storage = createMemoryStorage()
  const opened = () =>
    createSyncRunner({
      cloud,
      saves: [{ table: 'pieces', key: KEY, version: 1, steps: STEPS }],
      deviceSaves: ['pt-voicings'],
      storage,
      announce: () => undefined,
    })
  const songsOf = (name: string) => Object.keys(Object(rows.get(name)?.data.songs))
  const signIn = (name: string) => {
    who = name
    const runner = opened()
    if (runner.enter(name) !== 'switched') return { runner, left: null }
    const reloaded = opened()
    expect(reloaded.enter(name)).toBe('same')
    return { runner: reloaded, left: runner }
  }
  const sent = (data: SyncDocument['data']): SyncDocument => ({
    id: 'state',
    data,
    updatedAt: '2026-12-01T10:00:00.000Z',
    deleted: false,
  })
  const give = (name: string, data: SyncDocument['data']) => rows.set(name, sent(data))
  const giveDuringPush = (data: SyncDocument['data']) => (arriving = sent(data))
  return { storage, songsOf, signIn, give, giveDuringPush }
}

it('gives each account on the device its own songs, and brings them back', async () => {
  const { storage, songsOf, signIn } = device()
  const anna = signIn('anna').runner
  anna.storage.setItem(KEY, save('waltz'))
  await anna.syncNow()
  anna.storage.setItem(KEY, save('waltz', 'not sent yet'))
  anna.storage.setItem('pt-voicings', 'hers')

  const { runner: boris, left } = signIn('boris')
  expect(storage.getItem(KEY)).toBeNull()
  expect(storage.getItem('pt-voicings')).toBeNull()
  left?.storage.setItem(KEY, save('waltz'))
  expect(storage.getItem(KEY)).toBeNull()
  boris.storage.setItem(KEY, save('rondo'))
  await boris.syncNow()
  expect(songsOf('boris')).toEqual(['rondo'])
  expect(songsOf('anna')).toEqual(['waltz'])

  const again = signIn('anna').runner
  expect(storage.getItem('pt-voicings')).toBe('hers')
  await again.syncNow()
  expect(songsOf('anna')).toEqual(['waltz', 'not sent yet'])
})

it('mixes nothing when there is no room to put the songs aside', async () => {
  const { storage, songsOf, signIn } = device()
  const anna = signIn('anna').runner
  anna.storage.setItem(KEY, save('waltz'))
  const { setItem } = storage
  storage.setItem = (key, value) => {
    if (key.startsWith('pt-aside.')) throw new DOMException('full', 'QuotaExceededError')
    setItem(key, value)
  }
  const boris = signIn('boris').runner
  expect(await boris.syncNow()).toBe('failed')
  expect(songsOf('boris')).toEqual([])
  expect(storage.getItem(KEY)).toBe(save('waltz'))
})

it('gives a deleted account’s songs to the next sign-in', async () => {
  const { songsOf, signIn } = device()
  const anna = signIn('anna').runner
  anna.storage.setItem(KEY, save('waltz'))
  await anna.syncNow()
  anna.forgetAccount()
  await signIn('boris').runner.syncNow()
  expect(songsOf('boris')).toEqual(['waltz'])
})

it('sends a restored backup to the account', async () => {
  const { storage, songsOf, signIn } = device()
  const { runner } = signIn('anna')
  runner.storage.setItem(KEY, save('waltz'))
  await runner.syncNow()
  storage.setItem(KEY, save('waltz', 'rondo'))
  runner.noteRestored()
  await runner.syncNow()
  expect(songsOf('anna')).toEqual(['waltz', 'rondo'])
})

it('joins a save it has never sent with the account’s, instead of replacing it', async () => {
  const phone = device()
  phone.storage.setItem(KEY, save('waltz'))
  const { runner } = phone.signIn('anna')
  phone.give('anna', { songs: { rondo: 'rondo' }, _version: 1 })
  await runner.syncNow()
  expect(phone.songsOf('anna').sort()).toEqual(['rondo', 'waltz'])
  expect(phone.storage.getItem(KEY)).toContain('waltz')
})

it('keeps what another device sent when this one has the newer app', async () => {
  const laptop = device()
  const { runner } = laptop.signIn('anna')
  runner.storage.setItem(KEY, save('waltz'))
  await runner.syncNow()
  laptop.give('anna', cloudSongs(1, 'waltz', 'from the phone'))
  runner.storage.setItem(KEY, upgraded('waltz', 'from the laptop'))
  await runner.syncNow()
  expect(laptop.songsOf('anna').sort()).toEqual(['from the laptop', 'from the phone', 'waltz'])
  expect(laptop.storage.getItem(KEY)).toContain('from the phone')
})

it('keeps what a newer app sent once this one is updated too', async () => {
  const laptop = device()
  const { runner } = laptop.signIn('anna')
  runner.storage.setItem(KEY, save('waltz'))
  await runner.syncNow()
  laptop.give('anna', cloudSongs(2, 'waltz', 'from the phone'))
  await runner.syncNow()
  expect(laptop.storage.getItem(KEY)).toBe(save('waltz'))
  runner.storage.setItem(KEY, upgraded('waltz', 'from the laptop'))
  await runner.syncNow()
  expect(laptop.songsOf('anna').sort()).toEqual(['from the laptop', 'from the phone', 'waltz'])
})

it('never writes over what a newer app sends in the middle of a push', async () => {
  const laptop = device()
  const { runner } = laptop.signIn('anna')
  runner.storage.setItem(KEY, save('waltz'))
  laptop.giveDuringPush(cloudSongs(2, 'from the phone'))
  await runner.syncNow()
  expect(laptop.songsOf('anna')).toEqual(['from the phone'])
  expect(runner.status().waiting).toBe(1)
})

it('leaves a newer app’s songs in the account while this device holds none of its own', async () => {
  const laptop = device()
  laptop.give('anna', cloudSongs(2, 'from the phone'))
  const { runner } = laptop.signIn('anna')
  await runner.syncNow()
  expect(laptop.storage.getItem(KEY)).toBeNull()
  runner.storage.setItem(KEY, save('from the laptop'))
  await runner.syncNow()
  expect(runner.status().waiting).toBe(1)
  runner.storage.setItem(KEY, upgraded('from the laptop'))
  await runner.syncNow()
  expect(laptop.songsOf('anna').sort()).toEqual(['from the laptop', 'from the phone'])
})

it('writes nothing of one account into the next from a tab still open on it', async () => {
  const { storage, signIn } = device()
  const tab = signIn('anna').runner
  tab.storage.setItem(KEY, save('waltz'))
  signIn('boris')
  tab.storage.setItem(KEY, save('waltz', 'written late'))
  await tab.syncNow()
  expect(storage.getItem(KEY)).toBeNull()
})
