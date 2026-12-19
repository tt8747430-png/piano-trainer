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
