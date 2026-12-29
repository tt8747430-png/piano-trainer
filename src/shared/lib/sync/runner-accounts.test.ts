import { expect, it } from 'vitest'
import type { CloudSync } from '@/shared/api/sync'
import { createMemoryStorage } from '../safe-storage'
import type { SyncDocument } from './merge'
import { createSyncRunner } from './runner'

const KEY = 'pt-pieces'
const save = (...songs: string[]) =>
  JSON.stringify({ state: { songs: Object.fromEntries(songs.map((s) => [s, s])) }, version: 1 })

function device() {
  const rows = new Map<string, SyncDocument>()
  let who = 'anna'
  const cloud: CloudSync = {
    fetch: () => Promise.resolve({ ok: true, value: rows.get(who) ?? null }),
    push: (_table, document) => {
      rows.set(who, document)
      return Promise.resolve({ ok: true, value: null })
    },
  }
  const storage = createMemoryStorage()
  const opened = () =>
    createSyncRunner({
      cloud,
      saves: [{ table: 'pieces', key: KEY }],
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
  return { storage, songsOf, signIn }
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
